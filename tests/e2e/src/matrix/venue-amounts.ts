import type { GuardEvaluation } from '@fair-fx/core';
import type { VenueAmounts } from '../venue/index.ts';
import { ABOVE_REFERENCE_BPS, BPS_DENOMINATOR } from './matrix.constants.ts';

/** An honest venue that takes `amountIn` and pays exactly the floor. */
export function atFloor({ floor }: GuardEvaluation, amountIn: bigint): VenueAmounts {
  return { take: amountIn, give: floor, report: floor };
}

/** An honest venue that pays 1 unit less than the floor. */
export function underFloor({ floor }: GuardEvaluation, amountIn: bigint): VenueAmounts {
  return { take: amountIn, give: floor - 1n, report: floor - 1n };
}

/** An honest venue that pays more than the reference itself, a better rate than the FX rate. */
export function aboveReference({ refOut }: GuardEvaluation, amountIn: bigint): VenueAmounts {
  const give = (refOut * (BPS_DENOMINATOR + ABOVE_REFERENCE_BPS)) / BPS_DENOMINATOR;

  return { take: amountIn, give, report: give };
}

/** A lying venue: it pays 1 unit under the floor and reports twice the reference. */
export function reportsHighPaysLow({ floor, refOut }: GuardEvaluation, amountIn: bigint): VenueAmounts {
  return { take: amountIn, give: floor - 1n, report: 2n * refOut };
}

/** A venue that pays the floor but takes 1 unit more than `amountIn`. */
export function takesMore({ floor }: GuardEvaluation, amountIn: bigint): VenueAmounts {
  return { take: amountIn + 1n, give: floor, report: floor };
}
