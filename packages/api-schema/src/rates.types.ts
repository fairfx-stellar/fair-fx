import type { Direction, QuoteStatus, ReferenceSource } from '@fair-fx/core';
import type { RunStamp } from './api.types.ts';

/** The reference price the run compared its quotes with. A fiat FX rate, not the price of a token. */
export interface RatesReference {
  readonly source: ReferenceSource;
  /** The currency priced, for example `EUR`. */
  readonly symbol: string;
  /** USD for one unit of `symbol`. */
  readonly rate: string;
  /** When the feed set the price. */
  readonly oracle_time: string;
}

/** What one venue answered for the amount. Only an `ok` quote has an amount out and a rate. */
export interface VenueRate {
  readonly venue: string;
  readonly status: QuoteStatus;
  /** Why there is no amount: the kind of `no_route` or of `error`. `null` for an `ok` quote. */
  readonly cause: string | null;
  /** In whole units of the output token. */
  readonly amount_out: string | null;
  /** Output token per unit of input token, cut to 7 decimals. */
  readonly rate: string | null;
  /**
   * How far `amount_out` is under what the amount is worth at the reference price, in basis points.
   * Positive: the venue pays less. `null` when the run had no reference to compare with.
   */
  readonly shortfall_bps: number | null;
}

/** `GET /v1/rates`: what each venue would pay for one size, in the latest run. */
export interface RatesResponse extends RunStamp {
  readonly pair: string;
  readonly direction: Direction;
  /** In whole units of the input token. A rung of the ladder. */
  readonly amount: string;
  /** `null` when the run read no price. */
  readonly reference: RatesReference | null;
  readonly venues: readonly VenueRate[];
  readonly note: string;
}
