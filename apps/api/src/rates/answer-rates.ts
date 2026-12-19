import type { RatesResponse } from '@fair-fx/api-schema';
import type { ApiPlan } from '../plan/index.ts';
import { latestQuotesQuery, NoRunError, parseQuery, requireRung, requireSwap } from '../request/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { ratesQuerySchema } from './rates.schema.ts';
import { ratesResponse } from './rates-response.ts';

/**
 * `GET /v1/rates?pair=&direction=&amount=`. Throws a RequestError for a pair the API does not serve or
 * an amount that is not a rung, and a NoRunError when no run is stored.
 */
export async function answerRates(ports: ApiPorts, plan: ApiPlan, rawQuery: unknown): Promise<RatesResponse> {
  const query = parseQuery(ratesQuerySchema, rawQuery);
  const swap = requireSwap(plan, query.pair, query.direction);
  const rung = requireRung(plan.ladder, swap, query.amount);
  const latest = await ports.latestQuotes(latestQuotesQuery(swap));
  if (latest === null) {
    throw new NoRunError();
  }

  return ratesResponse(latest, swap, rung, ports.now());
}
