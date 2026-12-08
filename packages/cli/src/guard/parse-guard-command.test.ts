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

  it('reads swap with the venue to swap through', () => {
    const argv = ['swap', '--owner', OWNER, '--pair', 'USDC/EURC', '--amount', '100', '--venue', 'soroswap', '--network', 'testnet'];

    const args = parseGuardCommand(argv);

    expect(args).toEqual({
      command: 'swap',
      owner: OWNER,
      pair: 'USDC/EURC',
      direction: 'base_to_quote',
      network: 'testnet',
      amount: '100',
      venue: 'soroswap',
    });
  });

  it('reads policy set, refusing in closed hours and with no venue by default', () => {
    const args = parseGuardCommand(['policy', 'set', '--pair', 'USDC/EURC', '--max-shortfall-bps', '50', '--max-amount', '1000']);

    expect(args).toEqual({
      command: 'policy set',
      owner: undefined,
      pair: 'USDC/EURC',
      direction: 'base_to_quote',
      network: 'mainnet',
      maxShortfallBps: 50,
      maxAmount: '1000',
      maxOracleAge: undefined,
      closed: 'refuse',
      closedLimitBps: undefined,
      venues: [],
    });
  });

  it('reads the venues of policy set as a comma separated list, and a closed limit', () => {
    const args = parseGuardCommand([
      'policy',
      'set',
      '--pair',
      'USDC/EURC',
      '--max-shortfall-bps',
      '50',
      '--max-amount',
      '1000',
      '--closed',
      'limit',
      '--closed-limit-bps',
      '300',
      '--venues',
      'CA,CB',
    ]);

    expect(args).toMatchObject({ closed: 'limit', closedLimitBps: 300, venues: ['CA', 'CB'] });
  });

  it.each([
    { what: 'no command is given', argv: [], says: 'unknown command (none)' },
    { what: 'policy has no such command', argv: ['policy', 'remove', '--owner', OWNER], says: 'unknown command policy remove' },
    { what: 'the limit is empty', argv: ['policy', 'set', '--pair', 'USDC/EURC', '--max-shortfall-bps=', '--max-amount', '1000'], says: 'expected a whole number' },
    { what: 'a closed limit has no bps', argv: ['policy', 'set', '--pair', 'USDC/EURC', '--max-shortfall-bps', '50', '--max-amount', '1000', '--closed', 'limit'], says: '--closed-limit-bps goes with --closed limit' },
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
