import type { Direction, ReferenceSource } from '@fair-fx/core';

/**
 * The stored run with the latest slot, keyed by column name, as the driver returns it: a `BIGINT` as
 * text, a `TIMESTAMPTZ` as a `Date`. A run is stored once it has finished, so it is always complete.
 */
export interface LatestRunRow {
  readonly id: string;
  readonly slot: Date;
  readonly started_at: Date;
  readonly finished_at: Date;
  readonly ledger: string | null;
  readonly reference_state: string;
}

/** Which quotes of the latest run to read, and the reference read they are shown with. */
export interface LatestQuotesQuery {
  /** `BASE/QUOTE`, for example `USDC/EURC`. */
  readonly pair: string;
  readonly direction: Direction;
  /** For example `EUR` from the Reflector fiat feed. */
  readonly referenceSource: ReferenceSource;
  readonly referenceSymbol: string;
}

/** One read of a reference price. The price columns are `null` unless `status` is `ok`. */
export interface LatestReferenceRow {
  readonly status: string;
  /** USD price of the currency, scaled by 10^`decimals`. A `NUMERIC`, so text. */
  readonly price: string | null;
  readonly decimals: number | null;
  readonly oracle_time: Date | null;
  readonly expires_at: Date | null;
}

/**
 * What one venue answered for one size. Both amounts are in the smallest unit of their token, as text.
 * Only an `ok` quote has an amount out, and only one compared with a reference has a shortfall.
 */
export interface LatestQuoteRow {
  readonly venue: string;
  readonly amount_in: string;
  readonly amount_out: string | null;
  readonly status: string;
  readonly cause: string | null;
  readonly shortfall_bps: number | null;
  readonly quoted_at: Date;
}

/** The latest run with what it stored for one pair and direction. */
export interface LatestQuotes {
  readonly run: LatestRunRow;
  /** `null` when the run stored no read of the symbol from the source. */
  readonly reference: LatestReferenceRow | null;
  /** Every venue and size the run quoted, whatever the status, in venue and amount order. */
  readonly quotes: readonly LatestQuoteRow[];
}

/** How many quotes of a run, over every pair, direction and size, one venue answered with one status. */
export interface VenueStatusRow {
  readonly venue: string;
  readonly status: string;
  readonly quotes: number;
}

/** The latest run with how each venue answered in it. */
export interface RunHealth {
  readonly run: LatestRunRow;
  /** In venue and status order. A venue the run did not quote has no row. */
  readonly venues: readonly VenueStatusRow[];
}
