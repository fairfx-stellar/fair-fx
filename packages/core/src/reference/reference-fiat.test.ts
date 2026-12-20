import { ConfigError, referenceFiat } from '@fair-fx/core';
import { buildPair, EURC, USDC } from '@fair-fx/core/testing';

describe('referenceFiat', () => {
  it.each([
    { what: 'the quote', pair: buildPair() },
    { what: 'the base', pair: buildPair({ id: 'EURC/USDC', base: EURC, quote: USDC }) },
  ])('is the currency of the pair that is not USD, when that is $what', ({ pair }) => {
    expect(referenceFiat(pair)).toBe('EUR');
  });

  it('refuses a pair with no currency other than USD', () => {
    const read = () => referenceFiat(buildPair({ id: 'USDC/USDC', quote: USDC }));

    expect(read).toThrow(ConfigError);
    expect(read).toThrow('pair USDC/USDC must have exactly one currency other than USD');
  });
});
