import type {
  Direction,
  LedgerReading,
  LedgerSource,
  Pair,
  PinnedAsset,
  Quote,
  ReferenceFeed,
  ReferenceReading,
  ReferenceState,
  VenueAdapter,
  VenueId,
} from '@fair-fx/core';

/** What a quote reads: the venues, the reference feed and the latest ledger, whose close time dates the prices. */
export interface QuotePorts {
  readonly venues: readonly VenueAdapter[];
  readonly feed: ReferenceFeed;
  readonly ledger: LedgerSource;
}

/** One swap to quote. */
export interface QuoteRequest {
  /** `BASE/QUOTE` as in `pairs.json`, for example `USDC/EURC`. */
  readonly pair: string;
  readonly direction: Direction;
  /** In whole units of the input token, as a decimal string: `"10000"`, `"2.5"`. */
  readonly amount: string;
}

/** How one venue answered, with what it pays as a decimal string. */
export interface VenueQuote {
  readonly venue: VenueId;
  readonly quote: Quote;
  /** In whole units of the output token. `null` when the venue gave no price. */
  readonly amountOut: string | null;
  /**
   * How far the venue pays below the FX rate, in basis points: negative when it pays more. `null`
   * when there is no price, or no reference usable to compare with.
   */
  readonly shortfallBps: bigint | null;
}

/** Every venue's answer for one swap, and the prices and ledger it was judged by. */
export interface QuoteReport {
  readonly pair: Pair;
  readonly direction: Direction;
  readonly input: PinnedAsset;
  readonly output: PinnedAsset;
  /** The amount in, in whole units, written the way the input token's decimals allow. */
  readonly amountIn: string;
  readonly ledger: LedgerReading;
  /** One reading per currency of the pair. */
  readonly references: readonly ReferenceReading[];
  /** Judged at the close time of the latest ledger. `unknown` when that ledger could not be read. */
  readonly referenceState: ReferenceState;
  readonly venues: readonly VenueQuote[];
}
