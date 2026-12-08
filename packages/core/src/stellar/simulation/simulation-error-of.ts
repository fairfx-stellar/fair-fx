import type { rpc } from '@stellar/stellar-sdk';
import { contractFailureOf } from './contract-failure.ts';
import { SimulationError } from './simulation.error.ts';

/**
 * The SimulationError of a failed simulation. Its message is the node's own text, which callers match (a
 * Soroswap empty pool), followed by the contract that raised the error when the events say.
 */
export function simulationErrorOf(simulation: rpc.Api.SimulateTransactionErrorResponse): SimulationError {
  const failure = contractFailureOf(simulation.events);
  const message = failure === null ? simulation.error : `${simulation.error}, raised by contract ${failure.contract}`;

  return new SimulationError(message, { failure });
}
