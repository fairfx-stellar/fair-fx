import { liveSwapPorts } from '@fair-fx/sdk';
import { useCallback, useEffect, useRef } from 'react';
import { recordActivity } from '../activity/index.ts';
import { TESTNET } from '../chain/index.ts';
import { useWallet } from '../wallet/index.ts';
import type { SwapTools } from './attempt.types.ts';
import { lookUpSent } from './read-sent.ts';
import { LOOK_AGAIN_MS, LOOK_UNTIL_MS } from './swap.constants.ts';

/** Resolves once somebody sees the page. */
export function seen(): Promise<void> {
  return new Promise((resolve) => {
    const look = () => {
      if (document.visibilityState === 'visible') {
        document.removeEventListener('visibilitychange', look);
        resolve();
      }
    };

    document.addEventListener('visibilitychange', look);
    look();
  });
}

/** What a swap of `account` reaches outside for, with the connected wallet. `null` without one. */
export function useSwapTools(): (account: string) => SwapTools | null {
  const wallet = useWallet();
  const latest = useRef(wallet);
  useEffect(() => {
    latest.current = wallet;
  });

  return useCallback((account) => {
    const { signer, app } = latest.current;
    if (signer === null || app === null) {
      return null;
    }

    const started = Date.now();

    return {
      signer,
      portsFor: (watched) => liveSwapPorts(TESTNET, watched),
      isSame: async () => {
        const look = await app.look().catch(() => null);
        if (look !== null) {
          return look.account === account && look.passphrase === TESTNET.passphrase;
        }

        // Some wallets do not tell. Then it is the one this page was connected with.
        return latest.current.account === account && !latest.current.wrongNetwork;
      },
      keep: (entry) => recordActivity(account, entry),
      lookUp: lookUpSent,
      rest: async () => {
        await new Promise((resolve) => setTimeout(resolve, LOOK_AGAIN_MS));
        await seen();

        return Date.now() - started < LOOK_UNTIL_MS;
      },
      now: () => new Date(),
    };
  }, []);
}
