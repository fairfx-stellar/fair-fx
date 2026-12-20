import type { ReferenceState } from '@fair-fx/core';
import type { ApiErrorCode } from './api.constants.ts';

/**
 * The collector run a response is served from. Every answer comes from one run, the latest one stored,
 * and carries its time.
 */
export interface RunStamp {
  /** When the run started, ISO 8601 in UTC. Its quotes were taken in the seconds after. */
  readonly run_time: string;
  /** True when the run started more than 15 minutes ago: the collector has missed runs, and the data is too old to act on. */
  readonly stale: boolean;
  /** What the run could say about its reference price. Only a `fresh` or `closed` run has a shortfall. */
  readonly reference_state: ReferenceState;
}

/** The body of every answer that is not a 200. */
export interface ErrorResponse {
  readonly error: {
    readonly code: ApiErrorCode;
    /** For a person to read. It may change; a program reads `code`. */
    readonly message: string;
  };
}
