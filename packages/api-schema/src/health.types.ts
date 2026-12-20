import type { RunStamp } from './api.types.ts';

/** How many quotes of the run one venue answered each way, over every pair, direction and size. */
export interface HealthVenue {
  readonly venue: string;
  readonly ok: number;
  readonly no_route: number;
  readonly error: number;
}

/** `GET /v1/health`: the latest run and how each venue answered in it. */
export interface HealthResponse extends RunStamp {
  readonly venues: readonly HealthVenue[];
}
