import { ReferenceState } from '@fair-fx/core';
import type { RunStamp } from '@fair-fx/api-schema';
import { PairState } from './display.types.ts';

/**
 * How far the pair can be judged from `stamp`: unknown when the run is older than 15 minutes, or when it
 * had no usable FX rate. No false comfort from a rate that stopped moving.
 */
export function pairStateOf(stamp: RunStamp): PairState {
  if (stamp.stale || stamp.reference_state === ReferenceState.Unknown) {
    return PairState.Unknown;
  }

  return stamp.reference_state === ReferenceState.Closed ? PairState.Closed : PairState.Fresh;
}
