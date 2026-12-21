import type { HistoryPoint } from '@fair-fx/api-schema';
import { QuoteStatus, ReferenceState } from '@fair-fx/core';

/** The start of the day the history tests run on. */
export const HISTORY_FROM_MS = Date.parse('2026-12-20T00:00:00Z');

/** A run `minutes` after the start of that day, with a fresh FX rate, that paid `shortfall` bps less. */
export function buildHistoryPoint(minutes: number, shortfall: number | null, status = QuoteStatus.Ok): HistoryPoint {
  return {
    run_time: new Date(HISTORY_FROM_MS + minutes * 60_000).toISOString(),
    reference_state: ReferenceState.Fresh,
    status,
    cause: null,
    amount_out: status === QuoteStatus.Ok ? '930' : null,
    shortfall_bps: shortfall,
  };
}
