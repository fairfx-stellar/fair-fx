import { ReferenceSource } from '@fair-fx/core';
import { WriteRunOutcome } from '@fair-fx/db/writes';
import { buildLedgerSource, buildPair, buildReferenceFeed, buildVenueAdapter, WEEKEND_WINDOW } from '@fair-fx/core/testing';
import type { CollectorPlan, CollectorPorts } from './collect.types.ts';

/** USDC/EURC on a ladder of 100 and 250, judged with the weekend closed. */
export function buildCollectorPlan(overrides: Partial<CollectorPlan> = {}): CollectorPlan {
  return {
    pairs: [buildPair()],
    ladder: [100n, 250n],
    referenceSource: ReferenceSource.ReflectorFx,
    closedWindow: WEEKEND_WINDOW,
    ...overrides,
  };
}

/**
 * One venue, a feed whose EUR price was set 60 seconds before the latest ledger closed (mainnet
 * ledger 65,693,709, 2026-11-27 04:43:36 UTC, a Friday), a collector clock that stays 5 seconds
 * after that, and a store that writes every run.
 */
export function buildCollectorPorts(overrides: Partial<CollectorPorts> = {}): CollectorPorts {
  return {
    venues: [buildVenueAdapter()],
    feed: buildReferenceFeed({
      lastPrice: () => Promise.resolve({ price: 109_531_321_156_430n, timestamp: 1_795_754_556n }),
    }),
    ledger: buildLedgerSource(),
    now: () => new Date('2026-11-27T04:43:41.000Z'),
    store: () => Promise.resolve(WriteRunOutcome.Written),
    ...overrides,
  };
}
