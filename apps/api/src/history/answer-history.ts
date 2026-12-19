import type { HistoryResponse } from '@fair-fx/api-schema';
import type { ApiPlan } from '../plan/index.ts';
import { parseQuery, requireRung, requireSwap } from '../request/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { historyQuerySchema } from './history.schema.ts';
import { historyResponse } from './history-response.ts';

/**
 * `GET /v1/history?pair=&direction=&venue=&amount=&from=&to=`. Throws a RequestError for a pair the API
 * does not serve, an amount that is not a rung, or a range that is empty or longer than 7 days. A range
 * with no run answers with no points.
 */
export async function answerHistory(ports: ApiPorts, plan: ApiPlan, rawQuery: unknown): Promise<HistoryResponse> {
  const request = parseQuery(historyQuerySchema, rawQuery);
  const swap = requireSwap(plan, request.pair, request.direction);
  const rung = requireRung(plan.ladder, swap, request.amount);
  const rows = await ports.history({
    pair: swap.planned.pair.id,
    direction: swap.direction,
    venue: request.venue,
    amountIn: rung.amountIn,
    from: request.from,
    to: request.to,
  });

  return historyResponse(rows, request, swap, rung);
}
