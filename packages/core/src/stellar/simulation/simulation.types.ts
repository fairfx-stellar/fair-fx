/** A contract error and the contract that raised it first, before any caller passed it on. */
export interface ContractFailure {
  /** The contract ID (C...) of the contract that raised the error. */
  readonly contract: string;
  readonly code: number;
}

/** The options of an error from a contract call: what failed, when the RPC node said which contract raised it. */
export interface ContractFailureOptions extends ErrorOptions {
  readonly failure?: ContractFailure | null | undefined;
}
