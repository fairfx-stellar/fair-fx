/**
 * The quote of pair `$1` in direction `$2` at venue `$3` for amount in `$4`, in each run with a slot in
 * `[$5, $6)`, with the run's slot, start and reference state, in slot order.
 */
export const SELECT_HISTORY_ROWS_SQL = `
  SELECT
    run.slot, run.started_at, run.reference_state,
    quote.status, quote.cause, quote.amount_out, quote.shortfall_bps
  FROM run
  JOIN quote_sample AS quote
    ON quote.run_id = run.id AND quote.pair = $1 AND quote.direction = $2 AND quote.venue = $3
      AND quote.amount_in = $4
  WHERE run.slot >= $5 AND run.slot < $6
  ORDER BY run.slot`;
