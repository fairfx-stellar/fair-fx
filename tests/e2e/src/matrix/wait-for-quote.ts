import { QuoteStatus, type Direction, type Pair, type VenueAdapter } from '@fair-fx/core';
import { setTimeout as sleep } from 'node:timers/promises';
import { QUOTE_POLL_MS, QUOTE_WAIT_MS, RunError } from '../run/index.ts';

/**
 * Resolves once `quoter` quotes `amountIn` of `pair` at exactly `amountOut`, since Horizon may not show an
 * offer the moment it is applied. Throws a RunError when it has not after `QUOTE_WAIT_MS`.
 */
export async function waitForQuote(quoter: VenueAdapter, pair: Pair, direction: Direction, amountIn: bigint, amountOut: bigint): Promise<void> {
  const deadline = Date.now() + QUOTE_WAIT_MS;
  let last = '';
  while (Date.now() < deadline) {
    const quote = await quoter.quote(pair, direction, amountIn);
    if (quote.status === QuoteStatus.Ok && quote.amountOut === amountOut) {
      return;
    }

    last = quote.status === QuoteStatus.Ok ? `${quote.amountOut}` : quote.status;
    await sleep(QUOTE_POLL_MS);
  }

  throw new RunError(`SDEX did not quote ${amountIn} for ${amountOut} within ${QUOTE_WAIT_MS} ms; it last quoted ${last}`);
}
