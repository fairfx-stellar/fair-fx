import { z } from 'zod';
import { GuardResponseError } from './guard.error.ts';

/** `value` checked against `schema`. Throws a GuardResponseError that lists each problem. */
export function parseGuardResponse<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new GuardResponseError(`fx_guard answered in an unknown shape\n${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
}
