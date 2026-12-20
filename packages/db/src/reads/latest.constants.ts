/**
 * The run with the latest slot, or no row. By slot, not by id: an id says when a run was written, and
 * a run of an earlier slot can be written after a later one.
 */
export const SELECT_LATEST_RUN_SQL = `
  SELECT id, slot, started_at, finished_at, ledger, reference_state
  FROM run
  ORDER BY slot DESC
  LIMIT 1`;

/** The read of symbol `$3` from source `$2` in run `$1`, or no row. */
export const SELECT_RUN_REFERENCE_SQL = `
  SELECT status, price, decimals, oracle_time, expires_at
  FROM reference_sample
  WHERE run_id = $1 AND source = $2 AND symbol = $3`;

/** The quotes of pair `$2` in direction `$3` in run `$1`, in venue and amount order. */
export const SELECT_RUN_QUOTES_SQL = `
  SELECT venue, amount_in, amount_out, status, cause, shortfall_bps, quoted_at
  FROM quote_sample
  WHERE run_id = $1 AND pair = $2 AND direction = $3
  ORDER BY venue, amount_in`;

/** How many quotes of run `$1` each venue answered with each status, in venue and status order. */
export const SELECT_RUN_VENUE_STATUSES_SQL = `
  SELECT venue, status, count(*)::integer AS quotes
  FROM quote_sample
  WHERE run_id = $1
  GROUP BY venue, status
  ORDER BY venue, status`;
