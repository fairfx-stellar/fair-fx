import { cliSigner } from '@fair-fx/cli';
import { ConfigError, Network } from '@fair-fx/sdk';

describe('cliSigner', () => {
  // Not a key: both checks run before the key is read.
  const secret = 'not-a-secret-key';

  it('refuses to sign for any network but testnet', () => {
    const building = () => cliSigner({ FAIRFX_SECRET_KEY: secret }, Network.Mainnet, () => 'ports');

    expect(building).toThrow(new ConfigError('transactions are sent on testnet only, not on mainnet'));
  });

  it('asks for the key when FAIRFX_SECRET_KEY is not set', () => {
    const building = () => cliSigner({ FAIRFX_SECRET_KEY: ' ' }, Network.Testnet, () => 'ports');

    expect(building).toThrow('FAIRFX_SECRET_KEY is not set');
  });
});
