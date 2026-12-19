import { QuoteStatus } from '@fair-fx/core';
import type { LatestQuoteRow } from '@fair-fx/db/reads';
import type { Rung } from '../request/index.ts';

/**
 * The largest size of `rungs`, in whole units, that one venue quoted inside the limit: its quote is `ok`
 * with a shortfall at or under `maxShortfallBps`, and so is the quote of every smaller rung. `0n` when
 * the smallest rung fails.
 *
 * `rungs` is the whole ladder, smallest first, and `quotes` are the venue's. A rung fails when the venue
 * has no quote for it, a quote with no amount, or one with no shortfall, so a size the run did not
 * measure is never called safe.
 */
export function safeSize(rungs: readonly Rung[], quotes: readonly LatestQuoteRow[], maxShortfallBps: number): bigint {
  let safe = 0n;
  for (const rung of rungs) {
    const quote = quotes.find((candidate) => BigInt(candidate.amount_in) === rung.amountIn);
    const shortfallBps = quote?.status === QuoteStatus.Ok ? quote.shortfall_bps : null;
    if (shortfallBps === null || shortfallBps > maxShortfallBps) {
      return safe;
    }

    safe = rung.units;
  }

  return safe;
}
