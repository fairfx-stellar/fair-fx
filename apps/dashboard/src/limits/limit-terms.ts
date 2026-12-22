import { ClosedHoursKind, formatDecimalAmount, type GuardPolicy } from '@fair-fx/core';
import { groupedText, numberIn } from './numbers.ts';
import type { LimitTerms } from './limits.types.ts';

/** What the policy the contract keeps says to a person. */
export function termsOf(policy: GuardPolicy): LimitTerms {
  return {
    limitBps: policy.maxShortfallBps,
    most: plainAmount(formatDecimalAmount(policy.maxAmountIn, policy.decimalsIn)),
    ageSeconds: Number(policy.maxOracleAge),
    closedHours: policy.closedHours,
    venues: policy.venues,
  };
}

/** An amount without the zeros at its end, so that the same amount is the same text. */
export function plainAmount(amount: string): string {
  return groupedText(amount).replaceAll(',', '');
}

/** Whether two limits are the same to the contract. The order of the venues means nothing to it. */
export function sameTerms(a: LimitTerms, b: LimitTerms): boolean {
  return (
    a.limitBps === b.limitBps &&
    plainAmount(a.most) === plainAmount(b.most) &&
    a.ageSeconds === b.ageSeconds &&
    JSON.stringify(closedValues(a)) === JSON.stringify(closedValues(b)) &&
    a.venues.length === b.venues.length &&
    a.venues.every((venue) => b.venues.includes(venue))
  );
}

/** What the closed hours come down to, for a comparison. */
export function closedValues({ closedHours }: LimitTerms): readonly (string | number)[] {
  if (closedHours.kind === ClosedHoursKind.None) {
    return [closedHours.kind];
  }

  const { kind, window } = closedHours;

  return [kind, window.start, window.end, closedHours.kind === ClosedHoursKind.Limit ? closedHours.maxShortfallBps : ''];
}

/** Whether the limit pauses its direction: nothing may be paid in one swap. */
export function isPaused({ most }: LimitTerms): boolean {
  return Number(numberIn(most, Infinity)) === 0;
}
