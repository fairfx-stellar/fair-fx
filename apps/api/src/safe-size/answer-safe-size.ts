import type { SafeSizeResponse } from '@fair-fx/api-schema';
import type { ApiPlan } from '../plan/index.ts';
import { latestQuotesQuery, NoRunError, parseQuery, requireSwap, rungsOf } from '../request/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { safeSizeQuerySchema } from './safe-size.schema.ts';
import { safeSizeResponse } from './safe-size-response.ts';

/**
 * `GET /v1/safe-size?pair=&direction=&max_shortfall_bps=`. Throws a RequestError for a pair the API does
 * not serve, and a NoRunError when no run is stored.
 */
export async function answerSafeSize(ports: ApiPorts, plan: ApiPlan, rawQuery: unknown): Promise<SafeSizeResponse> {
  const query = parseQuery(safeSizeQuerySchema, rawQuery);
  const swap = requireSwap(plan, query.pair, query.direction);
  const latest = await ports.latestQuotes(latestQuotesQuery(swap));
  if (latest === null) {
    throw new NoRunError();
  }

  return safeSizeResponse(latest, swap, rungsOf(plan.ladder, swap), query.max_shortfall_bps, ports.now());
}
