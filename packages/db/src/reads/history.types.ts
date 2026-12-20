import type { Direction, VenueId } from '@fair-fx/core';

/** Which stored quotes a history holds: one venue's answers for one size, over a time range. */
export interface HistoryQuery {
  /** `BASE/QUOTE`, for example `USDC/EURC`. */
  readonly pair: string;
  readonly direction: Direction;
  readonly venue: VenueId;
  /** In the smallest unit of the input token. */
  readonly amountIn: bigint;
  /** Runs whose slot is at or after `from` and before `to`. */
  readonly from: Date;
  readonly to: Date;
}

/**
 * What the venue answered in one run, keyed by column name, as the driver returns it: a `NUMERIC` as
 * text, a `TIMESTAMPTZ` as a `Date`. Only an `ok` quote has an amount out, in the smallest unit of the
 * output token, and only one compared with a reference has a shortfall.
 */
export interface HistoryRow {
  readonly slot: Date;
  readonly started_at: Date;
  readonly reference_state: string;
  readonly status: string;
  readonly cause: string | null;
  readonly amount_out: string | null;
  readonly shortfall_bps: number | null;
}
