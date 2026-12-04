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

/** Whether a venue's price was compared with the FX rate, and why not when it was not. */
export enum FxComparison {
  /** Compared: `shortfallBps` and `shortfallAmount` are set. */
  Measured = 'measured',
  /** The venue gave no price. */
  NoQuote = 'no_quote',
  /** No FX rate usable to compare with: a price could not be read, or its age could not be judged. */
  NoReference = 'no_reference',
  /** The amount in is worth less than one smallest unit of the output token at the FX rate, or the rate math refused it. */
  NotMeasurable = 'not_measurable',
}

/** How one venue answered, with what it pays as a decimal string and how that compares with the FX rate. */
export interface VenueQuote {
  readonly venue: VenueId;
  readonly quote: Quote;
  /** In whole units of the output token. `null` when the venue gave no price. */
  readonly amountOut: string | null;
  readonly comparison: FxComparison;
  /**
   * How much less the venue pays than the FX rate, in basis points of `fxAmountOut`, rounded up.
   * Positive means the user receives less than at the FX rate, negative means more. Set only when
   * `comparison` is `measured`.
   */
  readonly shortfallBps: bigint | null;
  /**
   * `fxAmountOut` minus `amountOut`, in whole units of the output token, with the same sign as
   * `shortfallBps`: `"19.1400000"` is 19.14 less than at the FX rate, `"-0.5519139"` is 0.5519139
   * more. Set only when `comparison` is `measured`.
   */
  readonly shortfallAmount: string | null;
}

/** What the amount in is worth in the output token at the FX rate, or why it could not be priced. */
export type FxAmount =
  | { readonly amount: bigint }
  | { readonly missing: FxComparison.NoReference | FxComparison.NotMeasurable };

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
  /**
   * What `amountIn` is worth in the output token at the FX rate, in whole units, rounded down. The FX
   * rate prices each token as its fiat (1 USDC = 1 USD, 1 EURC = 1 EUR), so a gap to it mixes the
   * venue's spread with how far each stablecoin trades from its peg. `null` when it could not be
   * priced; each venue's `comparison` says why.
   */
  readonly fxAmountOut: string | null;
  readonly venues: readonly VenueQuote[];
}
