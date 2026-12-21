/** How far a pair can be judged, from the run it is read from. */
export enum PairState {
  /** The FX rate is recent: each quote can be judged against it. */
  Fresh = 'fresh',
  /** The FX market is closed: the rate is usable but does not move. */
  Closed = 'closed',
  /** No usable FX rate, or a run older than 15 minutes: nothing is judged. */
  Unknown = 'unknown',
}

/** What one quote says against the limit a reader picked. */
export enum Verdict {
  Within = 'within',
  Over = 'over',
  NoRoute = 'no_route',
  Failed = 'failed',
  /** The pair is unknown, so the quote is shown without a judgement. */
  Unknown = 'unknown',
}

/** The tone a verdict is shown in, as the design catalog names them. */
export type Tone = 'quiet' | 'good' | 'warning' | 'bad';
