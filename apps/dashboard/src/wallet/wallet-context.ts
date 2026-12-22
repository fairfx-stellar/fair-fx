import { createContext, use } from 'react';
import { type WalletState, WalletStatus } from './wallet.types.ts';

export const NO_WALLET: WalletState = {
  status: WalletStatus.Starting,
  account: null,
  app: null,
  wrongNetwork: false,
  signer: null,
  open: () => undefined,
  disconnect: () => undefined,
};

export const WalletContext = createContext<WalletState>(NO_WALLET);

/** The wallet of the page: who is connected, and how to ask for one. */
export function useWallet(): WalletState {
  return use(WalletContext);
}
