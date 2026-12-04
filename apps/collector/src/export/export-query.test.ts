import { exportQuery } from '@fair-fx/collector';
import { ConfigError, ReferenceSource } from '@fair-fx/core';
import { buildPair, USDC } from '@fair-fx/core/testing';

const RANGE = { from: new Date('2026-11-26T00:00:00.000Z'), to: new Date('2026-11-27T00:00:00.000Z') };

describe('exportQuery', () => {
  it('reads the pair with the Reflector price of its currency that is not USD', () => {
    const query = exportQuery([buildPair()], { pair: 'USDC/EURC', ...RANGE });

    expect(query).toEqual({ pair: 'USDC/EURC', referenceSource: ReferenceSource.ReflectorFx, referenceSymbol: 'EUR', ...RANGE });
  });

  it.each([
    { what: 'is not configured', pairs: [buildPair()], pair: 'USDC/XLM', says: 'USDC/XLM is not in pairs.json (USDC/EURC)' },
    { what: 'has no currency other than USD', pairs: [buildPair({ id: 'USDC/USDC', quote: USDC })], pair: 'USDC/USDC', says: 'exactly one currency other than USD' },
  ])('refuses a pair that $what', ({ pairs, pair, says }) => {
    const query = () => exportQuery(pairs, { pair, ...RANGE });

    expect(query).toThrow(ConfigError);
    expect(query).toThrow(says);
  });
});
