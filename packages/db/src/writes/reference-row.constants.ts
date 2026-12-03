import type { ReferenceRow } from './sample-row.types.ts';

/** The columns of a reference read that gave no price. */
export const NO_PRICE = {
  price: null,
  decimals: null,
  oracle_time: null,
  expires_at: null,
} as const satisfies Partial<ReferenceRow>;
