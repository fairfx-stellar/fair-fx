import type { xdr } from '@stellar/stellar-sdk';
import { contractErrorsOf } from './contract-errors-of.ts';
import type { ContractFailure } from './simulation.types.ts';

/**
 * The contract error a call failed with, and the contract that raised it, or `null` when `events` hold none.
 * A caller that does not catch a callee's error passes on the same code, so the failure is the first of the
 * last run of error events with one code. An error a caller caught earlier, as with `try_` calls, is left out.
 */
export function contractFailureOf(events: readonly xdr.DiagnosticEvent[]): ContractFailure | null {
  const failures = contractErrorsOf(events);
  const last = failures.at(-1);
  if (last === undefined) {
    return null;
  }

  let first = failures.length - 1;
  while (first > 0 && failures[first - 1]?.code === last.code) {
    first -= 1;
  }

  return failures[first] ?? last;
}
