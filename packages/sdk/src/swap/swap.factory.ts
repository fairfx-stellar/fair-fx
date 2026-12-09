import { QuoteStatus, VenueId, type GuardSwapper, type PathPayer, type VenueAdapter } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper } from '@fair-fx/core/testing';
import { GUARD_MODE, type SdexRoute } from '@fair-fx/venues';
import type { SwapPorts } from './swap.types.ts';

/** SDEX quoting 0.9185 of the amount in, through XLM. */
export function buildPathQuoter(quote?: VenueAdapter<SdexRoute>['quote']): VenueAdapter<SdexRoute> {
  return {
    id: VenueId.Sdex,
    mode: GUARD_MODE[VenueId.Sdex],
    quote:
      quote ??
      ((_pair, _direction, amountIn) =>
        Promise.resolve({ status: QuoteStatus.Ok, amountOut: (amountIn * 9_185n) / 10_000n, route: { path: ['native'] }, ledger: 1_234_568 })),
  };
}

/** A payer whose payments are applied in ledger 1,234,569 and deliver 91.85 EURC, unless `pay` replaces it. */
export function buildPathPayer(pay?: PathPayer['pay']): PathPayer {
  return {
    pay: pay ?? (() => Promise.resolve({ transaction: { hash: 'c'.repeat(64), ledger: 1_234_569 }, received: 918_500_000n })),
  };
}

/**
 * The guard of `buildGuardPorts`, with every Mode A venue swapped through `swapper`: 100 USDC in, 91.6784138
 * EURC out, and SDEX from `buildPathQuoter` and `buildPathPayer`.
 */
export function buildSwapPorts(overrides: Partial<SwapPorts> = {}, swapper: GuardSwapper = buildGuardSwapper()): SwapPorts {
  return {
    guard: buildGuardContract(),
    swapperFor: () => swapper,
    pathQuoter: buildPathQuoter(),
    pathPayer: buildPathPayer(),
    ...overrides,
  };
}
