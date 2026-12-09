import type { ContractFailure, ContractFailureOptions } from './simulation.types.ts';

/** A contract call could not be simulated, or returned no value. */
export class SimulationError extends Error {
  override readonly name = 'SimulationError';
  /** The contract error the call failed with, when the RPC node said which contract raised it. */
  readonly failure: ContractFailure | null;

  constructor(message: string, options: ContractFailureOptions = {}) {
    super(message, options);
    this.failure = options.failure ?? null;
  }
}
