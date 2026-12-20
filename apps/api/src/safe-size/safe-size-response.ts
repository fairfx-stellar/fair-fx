import { QUOTES_NOTE, type SafeSizeResponse } from '@fair-fx/api-schema';
import type { LatestQuotes } from '@fair-fx/db/reads';
import type { RequestedSwap, Rung } from '../request/index.ts';
import { runStamp } from '../run/index.ts';
import { safeSize } from './safe-size.ts';

/**
 * The safe size of `swap` at each venue of `latest`, the latest run, under the limit, as
 * `GET /v1/safe-size` answers it at `now`. `rungs` is the whole ladder of the swap.
 */
export function safeSizeResponse(
  latest: LatestQuotes,
  swap: RequestedSwap,
  rungs: readonly Rung[],
  maxShortfallBps: number,
  now: Date,
): SafeSizeResponse {
  const byVenue = Map.groupBy(latest.quotes, (quote) => quote.venue);

  return {
    ...runStamp(latest.run, now),
    pair: swap.planned.pair.id,
    direction: swap.direction,
    max_shortfall_bps: maxShortfallBps,
    venues: [...byVenue].map(([venue, quotes]) => ({
      venue,
      safe_size: safeSize(rungs, quotes, maxShortfallBps).toString(),
    })),
    note: QUOTES_NOTE,
  };
}
