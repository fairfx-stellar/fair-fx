import {
  ApiPath,
  historyResponseSchema,
  pairsResponseSchema,
  ratesResponseSchema,
  safeSizeResponseSchema,
  type HistoryPoint,
  type PairsResponse,
  type RatesResponse,
  type SafeSizeResponse,
} from '@fair-fx/api-schema';
import type { Direction } from '@fair-fx/core';
import { HISTORY_SECONDS, LATEST_SECONDS } from './api.constants.ts';
import { historyWindows } from './history-windows.ts';
import { readApi } from './read-api.ts';

/** The pairs, the ladder and the directions the collector quotes. */
export function readPairs(): Promise<PairsResponse> {
  return readApi(ApiPath.Pairs, {}, pairsResponseSchema, LATEST_SECONDS);
}

/** What each venue pays for `amount` in the latest run. */
export function readRates(pair: string, direction: Direction, amount: string): Promise<RatesResponse> {
  return readApi(ApiPath.Rates, { pair, direction, amount }, ratesResponseSchema, LATEST_SECONDS);
}

/** The largest rung each venue quoted inside `limitBps` in the latest run. */
export function readSafeSize(pair: string, direction: Direction, limitBps: number): Promise<SafeSizeResponse> {
  const query = { pair, direction, max_shortfall_bps: String(limitBps) };

  return readApi(ApiPath.SafeSize, query, safeSizeResponseSchema, LATEST_SECONDS);
}

/** What `venue` answered for `amount`, run after run, over the `spanMs` before `now`: one call per 7 days. */
export async function readHistory(
  swap: { readonly pair: string; readonly direction: Direction; readonly venue: string; readonly amount: string },
  spanMs: number,
  now: Date,
): Promise<HistoryPoint[]> {
  const answers = await Promise.all(
    historyWindows(now, spanMs).map((window) =>
      readApi(ApiPath.History, { ...swap, ...window }, historyResponseSchema, HISTORY_SECONDS),
    ),
  );

  return answers.flatMap((answer) => answer.points);
}
