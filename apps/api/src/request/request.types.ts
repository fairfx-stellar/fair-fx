import type { Direction, SwapAssets } from '@fair-fx/core';
import type { PlannedPair } from '../plan/index.ts';

/** The swap a request names: a pair the API serves, one way. */
export interface RequestedSwap {
  readonly planned: PlannedPair;
  readonly direction: Direction;
  readonly assets: SwapAssets;
}

/** The runs a request asks for: those of the slots at or after `from` and before `to`. */
export interface TimeRange {
  readonly from: Date;
  readonly to: Date;
}

/** One size of the ladder for a swap. */
export interface Rung {
  /** In whole units of the input token, as the ladder and a request name it. */
  readonly units: bigint;
  /** In the smallest unit of the input token, as a quote is stored. */
  readonly amountIn: bigint;
}
