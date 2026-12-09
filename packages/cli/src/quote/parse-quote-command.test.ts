import { parseQuoteCommand } from '@fair-fx/cli';
import { ConfigError } from '@fair-fx/sdk';

describe('parseQuoteCommand', () => {
  it('reads the pair and amount, quoting base to quote on mainnet by default', () => {
    const args = parseQuoteCommand(['quote', '--pair', 'USDC/EURC', '--amount', '10000']);

    expect(args).toEqual({ pair: 'USDC/EURC', amount: '10000', direction: 'base_to_quote', network: 'mainnet' });
  });

  it('reads a direction and a network when given', () => {
    const args = parseQuoteCommand([
      'quote',
      '--pair',
      'USDC/EURC',
      '--amount',
      '2.5',
      '--direction',
      'quote_to_base',
      '--network',
      'testnet',
    ]);

    expect(args).toEqual({ pair: 'USDC/EURC', amount: '2.5', direction: 'quote_to_base', network: 'testnet' });
  });

  it.each([
    { what: 'no command is given', argv: [], says: 'unknown command (none)' },
    { what: 'the command is not quote', argv: ['swap', '--pair', 'USDC/EURC'], says: 'unknown command swap' },
    { what: 'the amount is missing', argv: ['quote', '--pair', 'USDC/EURC'], says: 'amount' },
    { what: 'the direction is unknown', argv: ['quote', '--pair', 'USDC/EURC', '--amount', '5', '--direction', 'up'], says: 'direction' },
    { what: 'an option is unknown', argv: ['quote', '--pair', 'USDC/EURC', '--amount', '5', '--venue', 'sdex'], says: '--venue' },
  ])('refuses, with the usage, when $what', ({ argv, says }) => {
    const parse = () => parseQuoteCommand(argv);

    expect(parse).toThrow(ConfigError);
    expect(parse).toThrow(says);
    expect(parse).toThrow('usage: fairfx quote --pair USDC/EURC --amount 10000');
  });
});
