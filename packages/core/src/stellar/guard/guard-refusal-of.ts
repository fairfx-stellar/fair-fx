import { GUARD_REFUSAL_BY_CODE, GuardRefusalError } from '../../index.ts';
import { SimulationError } from '../simulation/index.ts';
import { TransactionError } from '../transaction/index.ts';

/**
 * `error` as a GuardRefusalError when the `fx_guard` at `guardId` raised it, or `error` unchanged. An error a
 * venue or a token raised keeps its own type even when the guard passed on the same code. A refusal in a
 * transaction the network applied keeps that transaction.
 */
export function guardRefusalOf(error: unknown, guardId: string): unknown {
  const failure = error instanceof SimulationError || error instanceof TransactionError ? error.failure : null;
  const refusal = failure?.contract === guardId ? GUARD_REFUSAL_BY_CODE[failure.code] : undefined;
  const sent = error instanceof TransactionError ? error.sent : undefined;

  return refusal === undefined ? error : new GuardRefusalError(refusal, { cause: error, sent });
}
