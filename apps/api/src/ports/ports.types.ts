import type {
  ExportQuery,
  ExportRow,
  HistoryQuery,
  HistoryRow,
  LatestQuotes,
  LatestQuotesQuery,
  RunHealth,
} from '@fair-fx/db/reads';

/** What the API reads through: the stored runs and a clock. It calls no venue and reads no network. */
export interface ApiPorts {
  /** What the latest run stored for a pair and direction, or `null` when no run is stored. */
  latestQuotes(query: LatestQuotesQuery): Promise<LatestQuotes | null>;
  /** The latest run with how each venue answered in it, or `null` when no run is stored. */
  health(): Promise<RunHealth | null>;
  /** What one venue answered for one size in each run of a range, oldest first. */
  history(query: HistoryQuery): Promise<readonly HistoryRow[]>;
  /** Every stored quote of a pair in a range, in slot order, a page of runs at a time. No page is empty. */
  exportPages(query: ExportQuery): AsyncIterable<readonly ExportRow[]>;
  now(): Date;
}
