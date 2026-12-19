import type { RateLimitOptions, RateLimitPluginOptions } from '@fastify/rate-limit';
import { EXPORT_WINDOW, REQUEST_WINDOW } from './limit.constants.ts';
import type { ApiLimits } from './limit.types.ts';
import { RateLimitError } from './rate-limit.error.ts';

/**
 * The limit on every route that sets none of its own, counted per address in this process's memory:
 * two servers would each count on their own. A request over the limit throws a RateLimitError.
 */
export function requestLimit(limits: ApiLimits): RateLimitPluginOptions {
  return {
    max: limits.requestsPerMinute,
    timeWindow: REQUEST_WINDOW,
    errorResponseBuilder: (_request, context) => new RateLimitError(context.after),
  };
}

/** The limit of the export route, with a count of its own. */
export function exportLimit(limits: ApiLimits): RateLimitOptions {
  return { max: limits.exportsPerHour, timeWindow: EXPORT_WINDOW };
}
