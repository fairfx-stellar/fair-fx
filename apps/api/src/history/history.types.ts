import type { Direction, VenueId } from '@fair-fx/core';
import type { TimeRange } from '../request/index.ts';

/** The query string of `GET /v1/history`, read. */
export interface HistoryRequest extends TimeRange {
  readonly pair: string;
  readonly direction: Direction;
  readonly venue: VenueId;
  /** In whole units of the input token. */
  readonly amount: bigint;
}
