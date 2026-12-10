import { QuoteStatus, type Direction, type Pair, type VenueAdapter } from '@fair-fx/core';
import { setTimeout as sleep } from 'node:timers/promises';
import { QUOTE_POLL_MS, QUOTE_WAIT_MS, RunError, type SentOffer } from '../run/index.ts';
import { showsOffer } from './shows-offer.ts';

/**
 * Resolves once `quoter` quotes `amountIn` of `pair` at exactly `amountOut` from a ledger past the one that
 * applied `offer`, since Horizon may not show an offer the moment it is applied, and one backend may show it
 * before another. Throws a RunError when it has not after `QUOTE_WAIT_MS`.
 */
export async function waitForQuote(
  quoter: VenueAdapter,
  pair: Pair,
  direction: Direction,
  amountIn: bigint,
  amountOut: bigint,
  offer: SentOffer,
): Promise<void> {
  const deadline = Date.now() + QUOTE_WAIT_MS;
  let last = '';
  while (Date.now() < deadline) {
    const quote = await quoter.quote(pair, direction, amountIn);
    if (showsOffer(quote, amountOut, offer)) {
      return;
    }

    last = quote.status === QuoteStatus.Ok ? `${quote.amountOut} in ledger ${quote.ledger ?? 'unknown'}` : quote.status;
    await sleep(QUOTE_POLL_MS);
  }

  throw new RunError(
    `SDEX did not quote ${amountIn} for ${amountOut} past ledger ${offer.ledger} within ${QUOTE_WAIT_MS} ms; it last quoted ${last}`,
  );
}
