import type { ReferenceSource } from '@fair-fx/core';

/** Which stored quotes an export holds. */
export interface ExportQuery {
  /** `BASE/QUOTE`, for example `USDC/EURC`. */
  readonly pair: string;
  /** The reference read each quote is shown with, for example `EUR` from the Reflector fiat feed. */
  readonly referenceSource: ReferenceSource;
  readonly referenceSymbol: string;
  /** Runs whose slot is at or after `from` and before `to`. */
  readonly from: Date;
  readonly to: Date;
}

/** A run in a page of an export. `id` is a `BIGINT`, so the driver returns it as text. */
export interface PagedRun {
  readonly id: string;
  readonly slot: Date;
}

/**
 * One stored quote with its run and its reference read, keyed by column name, as the driver returns
 * them: a `NUMERIC` or `BIGINT` as text, a `TIMESTAMPTZ` as a `Date`. The reference columns are
 * `null` when the run stored no read of that symbol.
 */
export interface ExportRow {
  readonly slot: Date;
  readonly started_at: Date;
  readonly ledger: string | null;
  readonly reference_state: string;
  readonly pair: string;
  readonly direction: string;
  readonly venue: string;
  readonly amount_in: string;
  readonly amount_out: string | null;
  readonly status: string;
  readonly cause: string | null;
  readonly reason: string | null;
  readonly shortfall_bps: number | null;
  readonly quoted_at: Date;
  readonly reference_symbol: string | null;
  readonly reference_status: string | null;
  readonly reference_price: string | null;
  readonly reference_decimals: number | null;
  readonly reference_oracle_time: Date | null;
  readonly reference_expires_at: Date | null;
}
