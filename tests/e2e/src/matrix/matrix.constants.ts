import { WindowPlacement } from './closed-hours.types.ts';

/** The columns of the matrix table, in order. */
export const TABLE_COLUMNS = ['Rules', 'Case', 'Expected', 'Observed', 'Verdict', 'Transaction'] as const;

/** How far above the reference the venue pays in the case that must never be refused, in basis points. */
export const ABOVE_REFERENCE_BPS = 200n;
export const BPS_DENOMINATOR = 10_000n;

/** How much the owner tightens `max_shortfall_bps` in the policy write that must apply, in basis points. */
export const TIGHTER_SHORTFALL_BPS = 10;

/**
 * How far a placed closed window's ends sit from the ledger time, in seconds. Wide enough to hold over
 * the seconds between the ledger read and the swap; a run within twice this of the week boundary cannot
 * place every window and stops with an error.
 */
export const WINDOW_MARGIN_SECONDS = 600;

/** Whether the ledger time falls inside the window each placement puts around it. */
export const INSIDE_WINDOW: Readonly<Record<WindowPlacement, boolean>> = {
  [WindowPlacement.Around]: true,
  [WindowPlacement.WrapsAfterStart]: true,
  [WindowPlacement.WrapsBeforeEnd]: true,
  [WindowPlacement.WrapsAround]: false,
};

/** How much looser than the normal limit the closed limit of a closed-hours case is, in basis points. */
export const LOOSER_CLOSED_BPS = 100;
