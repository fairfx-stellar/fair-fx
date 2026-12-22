import type { ApiPair } from '@fair-fx/api-schema';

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

/** How a venue is drawn on every page: its colour and its shape, a circle, a square or a triangle. */
export enum VenueLook {
  Sdex = 'sdex',
  Aquarius = 'aquarius',
  Soroswap = 'soroswap',
  Other = 'other',
}

/** A pair and the codes of its two tokens: all a page needs to name them. */
export interface PairCodes extends Pick<ApiPair, 'pair'> {
  readonly base: Pick<ApiPair['base'], 'code'>;
  readonly quote: Pick<ApiPair['quote'], 'code'>;
}
