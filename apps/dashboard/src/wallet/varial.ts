import { signedBy } from './not-signed.ts';
import { type WalletApp, WalletId, WalletReach } from './wallet.types.ts';

/** The code of a wallet is loaded when it is asked for. */
export async function varialSdk() {
  return (await import('@stellar/varial-sdk')).default;
}

/** What Varial answered, or its error, thrown. */
export function answered<T extends { error?: { message: string } }>(answer: T): T {
  if (answer.error !== undefined) {
    throw new Error(answer.error.message);
  }

  return answer;
}

/** Varial, the wallet of the Stellar Development Foundation. Until October 2026 its name was Freighter. */
export const VARIAL: WalletApp = {
  id: WalletId.Varial,
  name: 'Varial',
  installHref: 'https://www.varialwallet.com/',
  reach: async () => ((await (await varialSdk()).isConnected()).isConnected ? WalletReach.Here : WalletReach.Missing),
  connect: async () => answered(await (await varialSdk()).requestAccess()).address,
  look: async () => {
    const sdk = await varialSdk();
    const [{ address }, { networkPassphrase }] = await Promise.all([sdk.getAddress(), sdk.getNetworkDetails()]);

    return address === '' || address === undefined ? null : { account: address, passphrase: networkPassphrase };
  },
  signerFor: (account) => (xdr, networkPassphrase) =>
    signedBy(async () => answered(await (await varialSdk()).signTransaction(xdr, { networkPassphrase, address: account })).signedTxXdr),
};
