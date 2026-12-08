import { buildGuardContract } from '@fair-fx/core/testing';
import type { GuardPorts } from './guard.types.ts';

/** A guard holding a 50 bps policy, whose floor of 100 USDC is 91.5784630 EURC out of 92.0386562 at the FX rate. */
export function buildGuardPorts(overrides: Partial<GuardPorts> = {}): GuardPorts {
  return { guard: buildGuardContract(), ...overrides };
}
