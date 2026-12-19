import type { HealthResponse } from '@fair-fx/api-schema';
import { QuoteStatus } from '@fair-fx/core';
import type { RunHealth } from '@fair-fx/db/reads';
import { runStamp } from '../run/index.ts';
import { statusCount } from './status-count.ts';

/** `health`, the latest run, as `GET /v1/health` answers it at `now`. */
export function healthResponse(health: RunHealth, now: Date): HealthResponse {
  const byVenue = Map.groupBy(health.venues, (row) => row.venue);

  return {
    ...runStamp(health.run, now),
    venues: [...byVenue].map(([venue, rows]) => ({
      venue,
      ok: statusCount(rows, QuoteStatus.Ok),
      no_route: statusCount(rows, QuoteStatus.NoRoute),
      error: statusCount(rows, QuoteStatus.Error),
    })),
  };
}
