import { GuardMode, type Pair } from '@fair-fx/core';
import { GUARD_MODE } from '@fair-fx/venues';
import { floorSwap } from './floor-swap.ts';
import { guardedSwap } from './guarded-swap.ts';
import type { SwapPorts, SwapReport, SwapRequest } from './swap.types.ts';

/** Swaps through `request.venue` in its mode: `guardedSwap` for a Soroban venue, `floorSwap` for SDEX. */
export function swap(ports: SwapPorts, pairs: readonly Pair[], request: SwapRequest): Promise<SwapReport> {
  return GUARD_MODE[request.venue] === GuardMode.B ? floorSwap(ports, pairs, request) : guardedSwap(ports, pairs, request);
}
