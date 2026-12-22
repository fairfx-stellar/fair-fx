/** One venue's line: its value against the FX rate at each point of time, `null` where it gave none. */
export interface Line {
  readonly venue: string;
  /** Basis points more than the FX rate: a venue that pays less is below zero. */
  readonly values: readonly (number | null)[];
}

/** What a chart of the history draws: the start of each bucket, ISO 8601, and a line per venue. */
export interface HistoryChart {
  readonly times: readonly string[];
  readonly lines: readonly Line[];
}

/** How one venue did over the range, from every run, not the buckets. */
export interface VenueSummary {
  readonly venue: string;
  readonly runs: number;
  /** Runs judged inside the limit, of the runs that could be judged. */
  readonly within: number;
  readonly judged: number;
  /** Runs with no quote: failed, or no route. */
  readonly unquoted: number;
  /** The shortfall in basis points of the median and of the worst judged run, if any. */
  readonly median: number | null;
  readonly worst: number | null;
}

/** A stretch of time the FX market was closed for. */
export interface ClosedSpan {
  readonly fromMs: number;
  readonly toMs: number;
}
