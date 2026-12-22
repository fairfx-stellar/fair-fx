import { useEffect } from 'react';
import type { SavedWallet } from './saved-wallet.ts';
import type { WalletLook } from './wallet.types.ts';

const LOOK_AGAIN_MS = 3000;

/**
 * Looks at the wallet again when the person comes back to the page, since they change the account or the
 * network in the wallet. While it is on the wrong network it also looks every few seconds: the page waits
 * for the change. A page nobody sees does not ask.
 */
export function useWalletLook(wallet: SavedWallet | null, waiting: boolean, onLook: (look: WalletLook) => void): void {
  useEffect(() => {
    if (wallet === null) {
      return;
    }

    let over = false;
    const look = () => {
      if (document.visibilityState === 'visible') {
        void wallet.app.look().then((found) => (over || found === null ? undefined : onLook(found)), () => undefined);
      }
    };

    look();
    const timer = waiting ? setInterval(look, LOOK_AGAIN_MS) : undefined;
    window.addEventListener('focus', look);
    document.addEventListener('visibilitychange', look);

    return () => {
      over = true;
      clearInterval(timer);
      window.removeEventListener('focus', look);
      document.removeEventListener('visibilitychange', look);
    };
  }, [wallet, waiting, onLook]);
}
