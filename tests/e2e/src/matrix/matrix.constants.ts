/** The columns of the matrix table, in order. */
export const TABLE_COLUMNS = ['Rules', 'Case', 'Expected', 'Observed', 'Verdict', 'Transaction'] as const;

/** How far above the reference the venue pays in the case that must never be refused, in basis points. */
export const ABOVE_REFERENCE_BPS = 200n;
export const BPS_DENOMINATOR = 10_000n;
