import type { LatestQuoteRow } from '@fair-fx/db/reads';
import { buildLatestQuoteRow } from '@fair-fx/db/testing';
import type { Rung } from '../request/index.ts';

/** 100, 250 and 500 units of a token with 7 decimals. */
export const THREE_RUNGS: readonly Rung[] = [
  { units: 100n, amountIn: 1_000_000_000n },
  { units: 250n, amountIn: 2_500_000_000n },
  { units: 500n, amountIn: 5_000_000_000n },
];

/** One venue's priced quote at each of `THREE_RUNGS`, smallest first, with the shortfall given for it. */
export function buildLadderQuotes(shortfalls: readonly (number | null)[]): LatestQuoteRow[] {
  return THREE_RUNGS.map((rung, index) =>
    buildLatestQuoteRow({ amount_in: rung.amountIn.toString(), shortfall_bps: shortfalls[index] ?? null }),
  );
}
