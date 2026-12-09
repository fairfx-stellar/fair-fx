import {
  DEFAULT_MARKET_HOURS,
  formatDecimalAmount,
  LedgerStatus,
  referenceState,
  ReferenceState,
  swapAssets,
  type Pair,
} from '@fair-fx/core';
import { fxAmount } from './fx-amount.ts';
import type { QuotePorts, QuoteReport, QuoteRequest } from './quote.types.ts';
import { readReferencesThenLedger } from './read-references-then-ledger.ts';
import { requestAmount } from './request-amount.ts';
import { requestedPair } from './requested-pair.ts';
import { venueQuote } from './venue-quote.ts';

/**
 * Asks every venue of `ports` what it would pay for `request`, and compares each answer with the FX
 * rate. The prices are judged at the close time of the latest ledger; when they are not usable, no
 * venue gets a shortfall, and each says why. Throws a QuoteRequestError for a pair not in `pairs` or
 * an amount that does not parse. Reads only: nothing is signed or sent.
 */
export async function quoteVenues(
  ports: QuotePorts,
  pairs: readonly Pair[],
  request: QuoteRequest,
): Promise<QuoteReport> {
  const pair = requestedPair(pairs, request.pair);
  const assets = swapAssets(pair, request.direction);
  const amountIn = requestAmount(request.amount, assets.input);
  const fiats = [...new Set([pair.base.fiat, pair.quote.fiat])];

  const [{ references, ledger }, quotes] = await Promise.all([
    readReferencesThenLedger(ports, fiats),
    Promise.all(
      ports.venues.map(async (venue) => ({ venue: venue.id, quote: await venue.quote(pair, request.direction, amountIn) })),
    ),
  ]);
  const state =
    ledger.status === LedgerStatus.Ok
      ? referenceState(references, DEFAULT_MARKET_HOURS.closedWindow, ledger.closeTime)
      : ReferenceState.Unknown;
  const fx = fxAmount(amountIn, assets, state === ReferenceState.Unknown ? null : references);

  return {
    pair,
    direction: request.direction,
    ...assets,
    amountIn: formatDecimalAmount(amountIn, assets.input.decimals),
    ledger,
    references,
    referenceState: state,
    fxAmountOut: 'amount' in fx ? formatDecimalAmount(fx.amount, assets.output.decimals) : null,
    venues: quotes.map(({ venue, quote }) => venueQuote(venue, quote, assets.output.decimals, fx)),
  };
}
