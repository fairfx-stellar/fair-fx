import type { QuoteStatus } from '@fair-fx/core';
import type { VenueStatusRow } from '@fair-fx/db/reads';

/** How many quotes `rows`, the counts of one venue, hold with `status`. */
export function statusCount(rows: readonly VenueStatusRow[], status: QuoteStatus): number {
  return rows.find((row) => row.status === status)?.quotes ?? 0;
}
