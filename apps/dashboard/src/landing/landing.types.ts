import type { ApiPair, RatesResponse, RunStamp, SafeSizeResponse } from '@fair-fx/api-schema';
import type { PairState } from '../display/index.ts';

/** What the landing page reads of the latest run: every size, and the largest one inside each limit a reader can pick. */
export interface LandingAnswers {
  readonly pair: ApiPair;
  readonly ladder: readonly string[];
  readonly rates: readonly RatesResponse[];
  readonly safeSizes: readonly SafeSizeResponse[];
}

/** The answers, judged at the moment the page is drawn. */
export interface LandingNumbers extends LandingAnswers {
  readonly state: PairState;
  readonly stamp: RunStamp;
  /** The size the page is about, and what it is worth at the FX rate. */
  readonly main: RatesResponse;
  readonly fair: string | null;
}

/** The numbers, or `undefined` when the API did not answer. */
export type Landing = Promise<LandingNumbers | undefined>;
