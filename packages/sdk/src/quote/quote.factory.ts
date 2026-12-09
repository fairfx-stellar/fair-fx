import { buildLedgerSource, buildReferenceFeed, buildVenueAdapter } from '@fair-fx/core/testing';
import type { QuotePorts } from './quote.types.ts';

/**
 * One venue paying 0.9185 of the amount in, a feed whose EUR price, 1.0953 USD, was set 60 seconds
 * before the latest ledger closed (mainnet ledger 65,693,709, 2026-11-27 04:43:36 UTC, a Friday).
 */
export function buildQuotePorts(overrides: Partial<QuotePorts> = {}): QuotePorts {
  return {
    venues: [buildVenueAdapter()],
    feed: buildReferenceFeed({
      lastPrice: () => Promise.resolve({ price: 109_531_321_156_430n, timestamp: 1_795_754_556n }),
    }),
    ledger: buildLedgerSource(),
    ...overrides,
  };
}
