import { HISTORY_WINDOW_MS, SLOT_MS } from './api.constants.ts';

/** One call's range, ISO 8601. */
export interface HistoryWindow {
  readonly from: string;
  readonly to: string;
}

/**
 * The calls that read the `spanMs` before `now`, oldest first, each at most 7 days long. The range
 * ends at the start of the current 5 minute slot, so the same addresses are asked for 5 minutes.
 */
export function historyWindows(now: Date, spanMs: number): HistoryWindow[] {
  const end = Math.floor(now.getTime() / SLOT_MS) * SLOT_MS;
  const windows: HistoryWindow[] = [];
  for (let to = end; to > end - spanMs; to -= HISTORY_WINDOW_MS) {
    const from = Math.max(to - HISTORY_WINDOW_MS, end - spanMs);
    windows.unshift({ from: new Date(from).toISOString(), to: new Date(to).toISOString() });
  }

  return windows;
}
