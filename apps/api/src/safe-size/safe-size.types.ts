import type { Direction } from '@fair-fx/core';

/** The query string of `GET /v1/safe-size`, read. */
export interface SafeSizeQuery {
  readonly pair: string;
  readonly direction: Direction;
  /** The limit: the largest shortfall a size may have and still be safe. */
  readonly max_shortfall_bps: number;
}
