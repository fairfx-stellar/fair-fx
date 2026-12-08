/**
 * Signs a transaction: takes its XDR and the network passphrase, resolves to the signed XDR. A wallet
 * signs through a callback of this shape, so the code that builds a transaction never holds a key.
 */
export type Signer = (transactionXdr: string, networkPassphrase: string) => Promise<string>;

/** A transaction the network applied. */
export interface SentTransaction {
  readonly hash: string;
  /** The ledger it was applied in. */
  readonly ledger: number;
}

/** A contract call the network applied, and what the call returned, unchecked. */
export interface SentCall {
  readonly transaction: SentTransaction;
  readonly returned: unknown;
}
