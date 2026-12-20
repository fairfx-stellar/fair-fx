import type { ApiLimits } from './limit.types.ts';

/** Limits no test reaches by accident, `overrides` on top. */
export function buildApiLimits(overrides: Partial<ApiLimits> = {}): ApiLimits {
  return { requestsPerMinute: 1000, exportsPerHour: 1000, exportsAtOnce: 1000, ...overrides };
}
