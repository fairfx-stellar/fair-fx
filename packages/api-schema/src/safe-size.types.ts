import type { Direction } from '@fair-fx/core';
import type { RunStamp } from './api.types.ts';

/** The largest size one venue quoted inside the limit. */
export interface VenueSafeSize {
  readonly venue: string;
  /**
   * The largest rung of the ladder whose quote is `ok` with a shortfall at or under the limit, every
   * smaller rung passing too, in whole units of the input token. `0` when the smallest rung fails. A
   * rung, never a size in between: only the rungs were quoted.
   */
  readonly safe_size: string;
}

/** `GET /v1/safe-size`: how much each venue takes inside a limit, in the latest run. */
export interface SafeSizeResponse extends RunStamp {
  readonly pair: string;
  readonly direction: Direction;
  readonly max_shortfall_bps: number;
  readonly venues: readonly VenueSafeSize[];
  readonly note: string;
}
