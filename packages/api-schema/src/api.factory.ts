import { Direction, Network, QuoteStatus, ReferenceSource, ReferenceState } from '@fair-fx/core';
import { EURC, USDC } from '@fair-fx/core/testing';
import { QUOTES_NOTE } from './api.constants.ts';
import type { RunStamp } from './api.types.ts';
import type { HealthResponse } from './health.types.ts';
import type { HistoryResponse } from './history.types.ts';
import type { PairsResponse } from './pairs.types.ts';
import type { RatesResponse } from './rates.types.ts';
import type { SafeSizeResponse } from './safe-size.types.ts';

/** A run that started at 08:56 UTC on 2026-11-26 with a fresh reference, read while it is recent. */
export const RUN_STAMP: RunStamp = {
  run_time: '2026-11-26T08:56:00.000Z',
  stale: false,
  reference_state: ReferenceState.Fresh,
};

/** USDC/EURC on mainnet with a ladder of two rungs. */
export function buildPairsResponse(overrides: Partial<PairsResponse> = {}): PairsResponse {
  return {
    network: Network.Mainnet,
    ladder: ['100', '250'],
    directions: [Direction.BaseToQuote, Direction.QuoteToBase],
    pairs: [{ pair: 'USDC/EURC', base: USDC, quote: EURC }],
    ...overrides,
  };
}

/** A run where SDEX answered both its quotes and Soroswap had no route for one. */
export function buildHealthResponse(overrides: Partial<HealthResponse> = {}): HealthResponse {
  return {
    ...RUN_STAMP,
    venues: [
      { venue: 'sdex', ok: 2, no_route: 0, error: 0 },
      { venue: 'soroswap', ok: 1, no_route: 1, error: 0 },
    ],
    ...overrides,
  };
}

/** 100 USDC to EURC: SDEX pays 60 bps over the reference, Soroswap has no route. */
export function buildRatesResponse(overrides: Partial<RatesResponse> = {}): RatesResponse {
  return {
    ...RUN_STAMP,
    pair: 'USDC/EURC',
    direction: Direction.BaseToQuote,
    amount: '100',
    reference: {
      source: ReferenceSource.ReflectorFx,
      symbol: 'EUR',
      rate: '1.09531321156430',
      oracle_time: '2026-11-26T08:55:00.000Z',
    },
    venues: [
      { venue: 'sdex', status: QuoteStatus.Ok, cause: null, amount_out: '91.8509809', rate: '0.9185098', shortfall_bps: -60 },
      { venue: 'soroswap', status: QuoteStatus.NoRoute, cause: 'no_path', amount_out: null, rate: null, shortfall_bps: null },
    ],
    note: QUOTES_NOTE,
    ...overrides,
  };
}

/** USDC to EURC inside 100 bps: SDEX up to 250 USDC, Soroswap at no size. */
export function buildSafeSizeResponse(overrides: Partial<SafeSizeResponse> = {}): SafeSizeResponse {
  return {
    ...RUN_STAMP,
    pair: 'USDC/EURC',
    direction: Direction.BaseToQuote,
    max_shortfall_bps: 100,
    venues: [
      { venue: 'sdex', safe_size: '250' },
      { venue: 'soroswap', safe_size: '0' },
    ],
    note: QUOTES_NOTE,
    ...overrides,
  };
}

/** What SDEX answered for 100 USDC to EURC in two runs: a priced quote, then no route with the market closed. */
export function buildHistoryResponse(overrides: Partial<HistoryResponse> = {}): HistoryResponse {
  return {
    pair: 'USDC/EURC',
    direction: Direction.BaseToQuote,
    venue: 'sdex',
    amount: '100',
    from: '2026-11-26T00:00:00.000Z',
    to: '2026-11-27T00:00:00.000Z',
    points: [
      {
        run_time: '2026-11-26T08:56:00.000Z',
        reference_state: ReferenceState.Fresh,
        status: QuoteStatus.Ok,
        cause: null,
        amount_out: '91.8509809',
        shortfall_bps: -60,
      },
      {
        run_time: '2026-11-26T09:01:00.000Z',
        reference_state: ReferenceState.Closed,
        status: QuoteStatus.NoRoute,
        cause: 'no_path',
        amount_out: null,
        shortfall_bps: null,
      },
    ],
    note: QUOTES_NOTE,
    ...overrides,
  };
}
