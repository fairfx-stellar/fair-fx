/** What became of a swap or a limit. */
export enum ActivityResult {
  /** Signed and sent, and not known yet to be applied: the page was closed, or the network did not say. */
  Sent = 'sent',
  Swapped = 'swapped',
  /** Stopped, by the guard or by the network, since it would pay less than the floor. */
  BelowLimit = 'below_limit',
  MarketClosed = 'market_closed',
  /** Refused by the guard for another reason, which `refusal` names. */
  Refused = 'refused',
  NotSigned = 'not_signed',
  Failed = 'failed',
  LimitSet = 'limit_set',
  LimitRemoved = 'limit_removed',
}

/** What both kinds of entry have. Amounts are in whole units, as decimal strings. */
export interface ActivityBase {
  readonly id: string;
  /** When it was asked, as an ISO time. */
  readonly at: string;
  /** The codes of the tokens: what is paid and what is received. */
  readonly input: string;
  readonly output: string;
  readonly result: ActivityResult;
  /** The transaction. Without one nothing was sent. */
  readonly hash?: string;
}

export interface SwapActivity extends ActivityBase {
  readonly kind: 'swap';
  readonly venue: string;
  readonly paid: string;
  readonly received?: string;
  /** How much less than the FX rate it paid, or would have paid, in basis points. */
  readonly shortfallBps?: number;
  /** Why the guard refused, as in the contract. */
  readonly refusal?: string;
}

export interface LimitActivity extends ActivityBase {
  readonly kind: 'limit';
  /** The limit that was set. Without one it was removed. */
  readonly limitBps?: number;
}

export type ActivityEntry = SwapActivity | LimitActivity;

/** What the network says of a transaction that was sent. */
export enum TransactionResult {
  Applied = 'applied',
  /** Applied, and undone: only the fee was paid. */
  Failed = 'failed',
  /** The network does not know it, yet or at all. */
  Unseen = 'unseen',
}
