import type { z } from 'zod';

/** What is wrong with a query string, one problem per parameter on one line: `amount: ...; to: ...`. */
export function queryProblems(error: z.ZodError): string {
  return error.issues.map((issue) => `${issue.path.join('.') || 'query'}: ${issue.message}`).join('; ');
}
