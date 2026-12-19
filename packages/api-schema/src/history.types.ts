import type { Direction, QuoteStatus, ReferenceState } from '@fair-fx/core';

/** What the venue answered for the amount in one run. */
export interface HistoryPoint {
  /** When the run started. */
  readonly run_time: string;
  readonly reference_state: ReferenceState;
  readonly status: QuoteStatus;
  readonly cause: string | null;
  /** In whole units of the output token. `null` unless the quote is `ok`. */
  readonly amount_out: string | null;
  readonly shortfall_bps: number | null;
}

/** `GET /v1/history`: what one venue answered for one size, run after run. */
export interface HistoryResponse {
  readonly pair: string;
  readonly direction: Direction;
  readonly venue: string;
  /** In whole units of the input token. A rung of the ladder. */
  readonly amount: string;
  /** The range read: runs of the 5 minute slots at or after `from` and before `to`. */
  readonly from: string;
  readonly to: string;
  /** Oldest first. A run that did not ask the venue for the amount has no point. */
  readonly points: readonly HistoryPoint[];
  readonly note: string;
}
