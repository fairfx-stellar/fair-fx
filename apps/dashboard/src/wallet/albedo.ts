import { signedBy } from './not-signed.ts';
import { type WalletApp, WalletId, WalletReach } from './wallet.types.ts';

export async function albedoIntent() {
  return (await import('@albedo-link/intent')).default;
}

/** Albedo signs in a window of its own, so there is nothing to install and no network to look at. */
export const ALBEDO: WalletApp = {
  id: WalletId.Albedo,
  name: 'Albedo',
  installHref: 'https://albedo.link/',
  reach: () => Promise.resolve(WalletReach.Window),
  connect: async () => (await (await albedoIntent()).publicKey({})).pubkey,
  look: () => Promise.resolve(null),
  signerFor: (account) => (xdr, network) =>
    signedBy(async () => (await (await albedoIntent()).tx({ xdr, pubkey: account, network, submit: false })).signed_envelope_xdr),
};
