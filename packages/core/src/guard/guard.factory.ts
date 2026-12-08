import { ClosedHoursKind, type GuardContract, type GuardPolicy, type GuardSwapper } from './guard.types.ts';

/**
 * `get_policy` as `scValToNative` gives it: 50 bps, prices up to 15 minutes old, 300 bps over the
 * weekend, at most 1,000 units in, one venue.
 */
export const GUARD_POLICY_ANSWER = {
  fiat_in: 'USD',
  fiat_out: 'EUR',
  decimals_in: 7,
  decimals_out: 7,
  max_shortfall_bps: 50,
  max_oracle_age: 900n,
  closed_hours: ['Limit', { start: 424_800, end: 597_600 }, 300],
  max_amount_in: 10_000_000_000n,
  venues: ['CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD'],
};

/**
 * `floor` of 100 USDC to EURC: `ref_out` and `floor` as the testnet guard returned them on 2026-12-08,
 * prices set at 2026-12-08 07:30:00 UTC in Unix seconds, the market open.
 */
export const GUARD_FLOOR_ANSWER = {
  ref_out: 920_386_562n,
  floor: 915_784_630n,
  oracle_time: 1_796_715_000n,
  market_closed: false,
};

/** A guard that answers `GUARD_POLICY_ANSWER` and `GUARD_FLOOR_ANSWER`, with `overrides` replacing any call. */
export function buildGuardContract(overrides: Partial<GuardContract> = {}): GuardContract {
  return {
    getPolicy: () => Promise.resolve(GUARD_POLICY_ANSWER),
    floor: () => Promise.resolve(GUARD_FLOOR_ANSWER),
    check: () => Promise.resolve(GUARD_FLOOR_ANSWER),
    ...overrides,
  };
}

/** `GUARD_POLICY_ANSWER` as a `GuardPolicy`, with `overrides` on top. */
export function buildGuardPolicy(overrides: Partial<GuardPolicy> = {}): GuardPolicy {
  return {
    fiatIn: 'USD',
    fiatOut: 'EUR',
    decimalsIn: 7,
    decimalsOut: 7,
    maxShortfallBps: 50,
    maxOracleAge: 900n,
    closedHours: { kind: ClosedHoursKind.Limit, window: { start: 424_800, end: 597_600 }, maxShortfallBps: 300 },
    maxAmountIn: 10_000_000_000n,
    venues: ['CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD'],
    ...overrides,
  };
}

/**
 * `guarded_swap` of 100 USDC to EURC as the testnet guard simulated it over the Soroswap router on
 * 2026-12-08: 91.6784138 EURC received against a floor of 91.5785065.
 */
export const GUARD_SWAP_ANSWER = {
  spent: 1_000_000_000n,
  received: 916_784_138n,
  ref_out: 920_387_000n,
  floor: 915_785_065n,
  oracle_time: 1_796_716_800n,
  market_closed: false,
};

/** A swapper whose swaps are applied in ledger 1,234,567 and return `GUARD_SWAP_ANSWER`, unless `swap` replaces it. */
export function buildGuardSwapper(swap?: GuardSwapper['swap']): GuardSwapper {
  return {
    swap:
      swap ??
      (() => Promise.resolve({ transaction: { hash: 'a'.repeat(64), ledger: 1_234_567 }, returned: GUARD_SWAP_ANSWER })),
  };
}
