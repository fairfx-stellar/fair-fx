import { signedBy } from './not-signed.ts';
import { type WalletApp, WalletId, WalletReach } from './wallet.types.ts';

/** One question to xBull: its extension where there is one, else its window. The connection is closed after it. */
export async function askXBull<T>(ask: (wallet: { connect(): Promise<string>; sign(asked: { xdr: string; publicKey: string; network: string }): Promise<string> }) => Promise<T>): Promise<T> {
  const { xBullWalletConnect } = await import('@creit.tech/xbull-wallet-connect');
  const wallet = new xBullWalletConnect();
  try {
    return await ask(wallet);
  } finally {
    wallet.closeConnections();
  }
}

export const XBULL: WalletApp = {
  id: WalletId.XBull,
  name: 'xBull',
  installHref: 'https://xbull.app/',
  reach: () => Promise.resolve('xBullSDK' in window ? WalletReach.Here : WalletReach.Window),
  connect: () => askXBull((wallet) => wallet.connect()),
  look: () => Promise.resolve(null),
  signerFor: (account) => (xdr, network) => signedBy(() => askXBull((wallet) => wallet.sign({ xdr, publicKey: account, network }))),
};
