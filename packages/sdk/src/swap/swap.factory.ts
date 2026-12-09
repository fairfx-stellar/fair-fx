import { buildGuardContract, buildGuardSwapper } from '@fair-fx/core/testing';
import type { GuardSwapper } from '@fair-fx/core';
import type { SwapPorts } from './swap.types.ts';

/** The guard of `buildGuardPorts`, with every venue swapped through `swapper`: 100 USDC in, 91.6784138 EURC out. */
export function buildSwapPorts(overrides: Partial<SwapPorts> = {}, swapper: GuardSwapper = buildGuardSwapper()): SwapPorts {
  return { guard: buildGuardContract(), swapperFor: () => swapper, ...overrides };
}
