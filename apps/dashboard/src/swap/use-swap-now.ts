import { type Direction, swapAssets, type VenueId } from '@fair-fx/core';
import { useCallback, useMemo } from 'react';
import { readHoldings } from '../chain/index.ts';
import { useWallet } from '../wallet/index.ts';
import { PAIR, readPolicy, readSwap } from './read-swap.ts';
import { ASK_AGAIN_MS } from './swap.constants.ts';
import { swapNow, type SwapNow } from './swap-now.ts';
import { usePolled } from './use-polled.ts';
import { useSettled } from './use-settled.ts';

export interface SwapChoice {
  readonly direction: Direction;
  readonly amount: string | null;
  readonly venue: VenueId | null;
}

/** The tokens of the one pair of Testnet, in `direction`. */
export function tokensOf(direction: Direction) {
  return swapAssets(PAIR, direction);
}

/**
 * What the page knows about the chosen swap, read again while `on`: the balance, the limit, the quotes and the
 * floor. `refresh` reads all of it now and gives what follows from it, `null` when the network did not answer.
 */
export function useSwapNow({ direction, amount, venue }: SwapChoice, on: boolean): SwapNow & { readonly refresh: () => Promise<SwapNow | null> } {
  const wallet = useWallet();
  const { account, wrongNetwork } = wallet;
  const asker = wrongNetwork ? null : account;
  const settled = useSettled(amount);
  const holdings = usePolled(asker, () => readHoldings(asker ?? ''), ASK_AGAIN_MS, on);
  const policy = usePolled(account === null ? null : `${account} ${direction}`, () => readPolicy(direction, account ?? ''), null, on);
  const reading = usePolled(settled === null ? null : `${account} ${direction} ${settled}`, () => readSwap(direction, settled ?? '', account), ASK_AGAIN_MS, on);
  const { refresh: readHeld } = holdings;
  const { refresh: readLimit } = policy;
  const { refresh: readQuotes } = reading;

  const chosen = useMemo(() => ({ wallet, direction, tokens: tokensOf(direction), amount, chosen: venue }), [wallet, direction, amount, venue]);
  const now = useMemo(
    () =>
      swapNow({
        ...chosen,
        holdings: holdings.value,
        policy: policy.value?.policy,
        reading: settled === amount ? reading.value : null,
        failed: holdings.failed || policy.failed || reading.failed,
      }),
    [chosen, holdings.value, holdings.failed, policy.value, policy.failed, reading.value, reading.failed, settled, amount],
  );
  const refresh = useCallback(async () => {
    const [held, limit, quotes] = await Promise.all([readHeld(), readLimit(), readQuotes()]);

    return held === null || limit === null || quotes === null ? null : swapNow({ ...chosen, holdings: held, policy: limit.policy, reading: quotes, failed: false });
  }, [readHeld, readLimit, readQuotes, chosen]);

  return { ...now, refresh };
}
