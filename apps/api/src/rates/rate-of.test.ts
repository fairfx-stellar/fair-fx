import { rateOf } from '@fair-fx/api';
import { EURC, USDC } from '@fair-fx/core/testing';

describe('rateOf', () => {
  it('is the output per unit of input, cut to 7 decimals and never rounded up', () => {
    // 91.8509809 EURC for 100 USDC is 0.918509809 each.
    const rate = rateOf(1_000_000_000n, 918_509_809n, { input: USDC, output: EURC });

    expect(rate).toBe('0.9185098');
  });

  it('counts each amount in the decimals of its own token', () => {
    const cents = { ...EURC, decimals: 2 };

    // 91.85 of a 2 decimal token for 100 USDC.
    expect(rateOf(1_000_000_000n, 9_185n, { input: USDC, output: cents })).toBe('0.9185000');
    // 100 USDC for 91.85 of it.
    expect(rateOf(9_185n, 1_000_000_000n, { input: cents, output: USDC })).toBe('1.0887316');
  });
});
