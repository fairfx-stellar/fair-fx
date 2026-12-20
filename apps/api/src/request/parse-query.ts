import type { z } from 'zod';
import { queryProblems } from './query-problems.ts';
import { RequestError } from './request.error.ts';

/** The query string of a request, read through `schema`. Throws a RequestError that lists each problem. */
export function parseQuery<Query>(schema: z.ZodType<Query>, rawQuery: unknown): Query {
  const parsed = schema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new RequestError(queryProblems(parsed.error));
  }

  return parsed.data;
}
