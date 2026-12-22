/** What an account of Testnet holds. */
export interface AccountHoldings {
  /** `false` when the account does not exist yet: it needs XLM first. */
  readonly funded: boolean;
  /** By `CODE:ISSUER`, or `XLM`, in whole units. A token without an entry has no trustline. */
  readonly amounts: Readonly<Record<string, string>>;
}
