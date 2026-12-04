import { GuardMode, QuoteStatus, VenueId, type VenueAdapter } from './venue.types.ts';

/** A venue that pays 0.9185 of the amount in, in the smallest unit of the output token, every time. */
export function buildVenueAdapter(overrides: Partial<VenueAdapter> = {}): VenueAdapter {
  return {
    id: VenueId.Sdex,
    mode: GuardMode.B,
    quote: (_pair, _direction, amountIn) =>
      Promise.resolve({
        status: QuoteStatus.Ok,
        amountOut: (amountIn * 9_185n) / 10_000n,
        route: { path: [] },
        ledger: 65_693_709,
      }),
    ...overrides,
  };
}
