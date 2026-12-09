import { z } from 'zod';

/** The topics of the diagnostic event the host writes when a contract fails: `error`, then the contract error. */
export const contractErrorTopicsSchema = z
  .tuple([z.literal('error'), z.object({ type: z.literal('contract'), code: z.number().int() })])
  .rest(z.unknown());
