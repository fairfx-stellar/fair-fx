import { NotSignedError, type WalletApp, WalletId, WalletReach, windowSigner } from '@fair-fx/dashboard/wallet';

describe('signing in a wallet that opens a window', () => {
  const appWith = (reach: WalletReach): WalletApp => ({
    id: WalletId.Albedo,
    name: 'Albedo',
    installHref: '',
    reach: () => Promise.resolve(reach),
    connect: () => Promise.resolve('G'),
    look: () => Promise.resolve(null),
    signerFor: (account) => (xdr, network) => Promise.resolve(`${account} ${xdr} ${network}`),
  });

  it('asks for a click when the last one is forgotten', async () => {
    const ask = vi.fn(() => Promise.resolve());

    await expect(windowSigner(appWith(WalletReach.Window), 'G', { clicked: () => false, ask })('xdr', 'net')).resolves.toBe('G xdr net');
    expect(ask).toHaveBeenCalledOnce();
  });

  it.each([
    ['the last click still counts', WalletReach.Window, true],
    ['the wallet is an extension', WalletReach.Here, false],
  ])('signs at once when %s', async (_, reach, clicked) => {
    const ask = vi.fn(() => Promise.resolve());
    await windowSigner(appWith(reach), 'G', { clicked: () => clicked, ask })('xdr', 'net');

    expect(ask).not.toHaveBeenCalled();
  });

  it('signs nothing when the person does not want to', async () => {
    const ask = () => Promise.reject(new NotSignedError('no'));

    await expect(windowSigner(appWith(WalletReach.Window), 'G', { clicked: () => false, ask })('xdr', 'net')).rejects.toThrow(NotSignedError);
  });
});
