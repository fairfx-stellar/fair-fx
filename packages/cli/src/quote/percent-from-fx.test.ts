import { percentFromFx } from '@fair-fx/cli';

describe('percentFromFx', () => {
  it.each([
    { bps: -60n, text: '0.60% above the FX rate' },
    { bps: 5n, text: '0.05% below the FX rate' },
    { bps: 7315n, text: '73.15% below the FX rate' },
    { bps: -100n, text: '1.00% above the FX rate' },
    { bps: 0n, text: 'at the FX rate' },
  ])('writes $bps bps as "$text"', ({ bps, text }) => {
    const written = percentFromFx(bps);

    expect(written).toBe(text);
  });
});
