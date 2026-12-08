import { parseGuardCommand } from '@fair-fx/cli';
import { ConfigError } from '@fair-fx/sdk';

const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';

describe('parseGuardCommand', () => {
  it('reads policy show, base to quote on mainnet by default', () => {
    const args = parseGuardCommand(['policy', 'show', '--owner', OWNER, '--pair', 'USDC/EURC']);

    expect(args).toEqual({
      command: 'policy show',
      owner: OWNER,
      pair: 'USDC/EURC',
      direction: 'base_to_quote',
      network: 'mainnet',
    });
  });

  it('reads check with --out as the amount out', () => {
    const args = parseGuardCommand([
      'check',
      '--owner',
      OWNER,
      '--pair',
      'USDC/EURC',
      '--amount',
      '100',
      '--out',
      '91.8',
      '--network',
      'testnet',
    ]);

    expect(args).toEqual({
      command: 'check',
      owner: OWNER,
      pair: 'USDC/EURC',
      direction: 'base_to_quote',
      network: 'testnet',
      amount: '100',
      amountOut: '91.8',
    });
  });

  it.each([
    { what: 'no command is given', argv: [], says: 'unknown command (none)' },
    { what: 'policy has no show', argv: ['policy', 'set', '--owner', OWNER], says: 'unknown command policy set' },
    { what: 'the owner is missing', argv: ['floor', '--pair', 'USDC/EURC', '--amount', '5'], says: 'owner' },
    { what: 'floor is given --out', argv: ['floor', '--owner', OWNER, '--pair', 'USDC/EURC', '--amount', '5', '--out', '4'], says: 'out' },
    { what: 'check has no --out', argv: ['check', '--owner', OWNER, '--pair', 'USDC/EURC', '--amount', '5'], says: 'out' },
  ])('refuses, with the usage, when $what', ({ argv, says }) => {
    const parse = () => parseGuardCommand(argv);

    expect(parse).toThrow(ConfigError);
    expect(parse).toThrow(says);
    expect(parse).toThrow('usage: fairfx check --owner G...');
  });
});
