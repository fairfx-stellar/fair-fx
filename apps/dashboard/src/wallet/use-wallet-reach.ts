import { useEffect, useState } from 'react';
import type { WalletId, WalletReach } from './wallet.types.ts';
import { WALLETS } from './wallets.constants.ts';

/** Which wallets this browser has, looked at each time the dialog opens. A wallet without an entry was not looked at yet. */
export function useWalletReach(open: boolean): Partial<Record<WalletId, WalletReach>> {
  const [reach, setReach] = useState<Partial<Record<WalletId, WalletReach>>>({});
  useEffect(() => {
    if (!open) {
      return;
    }

    for (const { id, reach: ask } of WALLETS) {
      void ask().then((found) => setReach((known) => ({ ...known, [id]: found })), () => undefined);
    }
  }, [open]);

  return reach;
}
