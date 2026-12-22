import { Direction } from '@fair-fx/core';
import { liveGuardPorts, liveGuardWritePorts, removePolicy, setPolicy, showPolicy } from '@fair-fx/sdk';
import { ActivityResult } from '../activity/index.ts';
import { TESTNET, TESTNET_PAIRS } from '../chain/index.ts';
import { type PairCodes, swapTokens } from '../display/index.ts';
import type { LimitWrite } from './limit-write.types.ts';
import { sameTerms, termsOf } from './limit-terms.ts';
import type { LimitTerms } from './limits.types.ts';

/** The pair limits are set for: the one of Testnet. */
export const PAIR = TESTNET_PAIRS[0];

/** The same, as the words of a direction take it. */
export const PAIR_CODES: PairCodes = { pair: PAIR.id, base: PAIR.base, quote: PAIR.quote };

/** The contract the guard calls to swap through Soroswap. */
export const SOROSWAP = TESTNET.soroswapRouter;

/** The contract that keeps the limits. */
export const GUARD = TESTNET.fxGuard ?? '';

/** The limits of an account, by direction. `null` where none is set. */
export type AccountLimits = Readonly<Record<Direction, LimitTerms | null>>;

/** The limit of `account` for one direction, as the contract has it now. Throws when Testnet does not answer. */
export async function readLimit(account: string, direction: Direction): Promise<LimitTerms | null> {
  const { policy } = await showPolicy(liveGuardPorts(TESTNET), TESTNET_PAIRS, { owner: account, pair: PAIR.id, direction });

  return policy === null ? null : termsOf(policy);
}

export async function readLimits(account: string): Promise<AccountLimits> {
  const [there, back] = await Promise.all([readLimit(account, Direction.BaseToQuote), readLimit(account, Direction.QuoteToBase)]);

  return { [Direction.BaseToQuote]: there, [Direction.QuoteToBase]: back };
}

/** What the activity keeps of a change made now. */
export function entryOf(direction: Direction, limitBps?: number): LimitWrite['entry'] {
  return { kind: 'limit', id: crypto.randomUUID(), at: new Date().toISOString(), ...swapTokens(PAIR_CODES, direction), limitBps };
}

/** The change that sets `terms` for the direction, over any limit it has. */
export function settingOf(account: string, direction: Direction, terms: LimitTerms): LimitWrite {
  return {
    send: async (signer) => {
      const { outcome } = await setPolicy(liveGuardWritePorts(TESTNET, signer), TESTNET_PAIRS, {
        owner: account,
        pair: PAIR.id,
        direction,
        maxShortfallBps: terms.limitBps,
        maxAmount: terms.most,
        maxOracleAge: terms.ageSeconds,
        closedHours: terms.closedHours,
        venues: terms.venues,
      });

      return outcome;
    },
    holds: async () => {
      const now = await readLimit(account, direction);

      return now !== null && sameTerms(now, terms);
    },
    entry: entryOf(direction, terms.limitBps),
    done: ActivityResult.LimitSet,
  };
}

/** The change that removes the limit of the direction. */
export function removalOf(account: string, direction: Direction): LimitWrite {
  return {
    send: async (signer) => (await removePolicy(liveGuardWritePorts(TESTNET, signer), TESTNET_PAIRS, { owner: account, pair: PAIR.id, direction })).outcome,
    holds: async () => (await readLimit(account, direction)) === null,
    entry: entryOf(direction),
    done: ActivityResult.LimitRemoved,
  };
}
