import { QUOTES_NOTE, type RatesResponse } from '@fair-fx/api-schema';
import type { LatestQuotes } from '@fair-fx/db/reads';
import type { RequestedSwap, Rung } from '../request/index.ts';
import { runStamp } from '../run/index.ts';
import { ratesReference } from './rates-reference.ts';
import { venueRate } from './venue-rate.ts';

/** What each venue answered for `rung` of `swap` in `latest`, the latest run, as `GET /v1/rates` answers it at `now`. */
export function ratesResponse(latest: LatestQuotes, swap: RequestedSwap, rung: Rung, now: Date): RatesResponse {
  const atRung = latest.quotes.filter((quote) => BigInt(quote.amount_in) === rung.amountIn);

  return {
    ...runStamp(latest.run, now),
    pair: swap.planned.pair.id,
    direction: swap.direction,
    amount: rung.units.toString(),
    reference: ratesReference(latest.reference, swap.planned.referenceFiat),
    venues: atRung.map((quote) => venueRate(quote, swap.assets)),
    note: QUOTES_NOTE,
  };
}
