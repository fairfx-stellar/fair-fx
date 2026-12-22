import { buildGuardContract } from '@fair-fx/core/testing';
import type { GuardWriter } from '@fair-fx/core';
import type { GuardPorts, GuardWritePorts } from './guard.types.ts';

/** A guard holding a 50 bps policy, whose floor of 100 USDC is 91.5784630 EURC out of 92.0386562 at the FX rate. */
export function buildGuardPorts(overrides: Partial<GuardPorts> = {}): GuardPorts {
  return { guard: buildGuardContract(), ...overrides };
}

/** A writer whose `setPolicy` and `removePolicy` are applied in testnet ledger 1,234,567. */
export function buildGuardWritePorts(overrides: Partial<GuardWriter> = {}): GuardWritePorts {
  return {
    writer: {
      setPolicy: () => Promise.resolve({ hash: 'a'.repeat(64), ledger: 1_234_567 }),
      removePolicy: () => Promise.resolve({ hash: 'b'.repeat(64), ledger: 1_234_567 }),
      ...overrides,
    },
  };
}
