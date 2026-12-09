/** What the run's oracle copy holds for the policy's output fiat when a case swaps. */
export enum OracleState {
  /** No price was ever set: only true before the first case that sets one. */
  Missing = 'missing',
  Priced = 'priced',
}

/** The oracle a case swaps against: left without a price, or priced with a price set `ageSeconds` before the latest ledger closed. */
export type OracleSetup =
  | { readonly kind: OracleState.Missing }
  | { readonly kind: OracleState.Priced; readonly price: bigint; readonly ageSeconds: number };
