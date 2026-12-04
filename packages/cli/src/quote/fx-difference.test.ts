import { fxDifference } from '@fair-fx/cli';

describe('fxDifference', () => {
  it.each([
    { bps: -60n, amount: '-0.5519139', text: '0.60% more (+0.5519139 EURC)' },
    { bps: 21n, amount: '19.1400000', text: '0.21% less (-19.1400000 EURC)' },
    { bps: 7315n, amount: '6678.3000000', text: '73.15% less (-6678.3000000 EURC)' },
    { bps: -100n, amount: '-0.9129809', text: '1.00% more (+0.9129809 EURC)' },
    { bps: 0n, amount: '-0.0000001', text: 'same as the FX rate' },
  ])('writes $bps bps and $amount EURC as "$text"', ({ bps, amount, text }) => {
    const written = fxDifference(bps, amount, 'EURC');

    expect(written).toBe(text);
  });
});
