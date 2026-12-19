import type { Direction } from '@fair-fx/core';

/** The query string of `GET /v1/rates`, read. */
export interface RatesQuery {
  readonly pair: string;
  readonly direction: Direction;
  /** In whole units of the input token. */
  readonly amount: bigint;
}
