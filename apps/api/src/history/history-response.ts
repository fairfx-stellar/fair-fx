import { QUOTES_NOTE, type HistoryPoint, type HistoryResponse } from '@fair-fx/api-schema';
import { parseEnumValue, QuoteStatus, ReferenceState } from '@fair-fx/core';
import type { HistoryRow } from '@fair-fx/db/reads';
import type { RequestedSwap, Rung } from '../request/index.ts';
import { wholeUnits } from '../run/index.ts';
import type { HistoryRequest } from './history.types.ts';

/** What the venue answered in one run, as the API writes it. */
export function historyPoint(row: HistoryRow, outputDecimals: number): HistoryPoint {
  return {
    run_time: row.started_at.toISOString(),
    reference_state: parseEnumValue(ReferenceState, row.reference_state, 'reference_state'),
    status: parseEnumValue(QuoteStatus, row.status, 'status'),
    cause: row.cause,
    amount_out: row.amount_out === null ? null : wholeUnits(row.amount_out, outputDecimals),
    shortfall_bps: row.shortfall_bps,
  };
}

/** `rows`, what one venue answered for `rung` of `swap` over the range of `request`, as `GET /v1/history` answers it. */
export function historyResponse(
  rows: readonly HistoryRow[],
  request: HistoryRequest,
  swap: RequestedSwap,
  rung: Rung,
): HistoryResponse {
  return {
    pair: swap.planned.pair.id,
    direction: swap.direction,
    venue: request.venue,
    amount: rung.units.toString(),
    from: request.from.toISOString(),
    to: request.to.toISOString(),
    points: rows.map((row) => historyPoint(row, swap.assets.output.decimals)),
    note: QUOTES_NOTE,
  };
}
