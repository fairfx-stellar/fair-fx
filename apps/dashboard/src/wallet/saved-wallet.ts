import type { WalletApp } from './wallet.types.ts';
import { WALLETS } from './wallets.constants.ts';

const KEY = 'fairfx.wallet';

export interface SavedWallet {
  readonly app: WalletApp;
  readonly account: string;
}

/** The wallet this browser was connected to: its name and the public address, nothing else. */
export function savedWallet(): SavedWallet | null {
  const [id, account] = (window.localStorage.getItem(KEY) ?? '').split(' ');
  const app = WALLETS.find((wallet) => wallet.id === id);

  return app === undefined || account === undefined ? null : { app, account };
}

export function saveWallet(wallet: SavedWallet | null): void {
  if (wallet === null) {
    window.localStorage.removeItem(KEY);

    return;
  }

  window.localStorage.setItem(KEY, `${wallet.app.id} ${wallet.account}`);
}
