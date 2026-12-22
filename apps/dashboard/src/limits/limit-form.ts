import { type ClosedHours, ClosedHoursKind } from '@fair-fx/core';
import { CLOSED_WINDOW, FIRST_CLOSED_LIMIT, FIRST_LIMIT, FIRST_MINUTES, FIRST_MOST } from './limits.constants.ts';
import type { LimitForm, LimitTerms } from './limits.types.ts';
import { bpsIn, groupedText, minutesText, numberIn, percentText, secondsIn } from './numbers.ts';

/** The form for a direction without a limit. A larger `amount`, the swap that asked for the limit, fits in it. */
export function firstForm(amount: string | null = null): LimitForm {
  return {
    limit: FIRST_LIMIT,
    most: groupedText(amount !== null && Number(amount) > FIRST_MOST ? amount : String(FIRST_MOST)),
    minutes: FIRST_MINUTES,
    closed: ClosedHoursKind.Refuse,
    closedLimit: FIRST_CLOSED_LIMIT,
    window: CLOSED_WINDOW,
    soroswap: true,
    otherVenues: [],
  };
}

/** The form filled in with a limit that is set. `soroswap` is the contract its switch is about. */
export function formOf({ limitBps, most, ageSeconds, closedHours, venues }: LimitTerms, soroswap: string): LimitForm {
  return {
    limit: percentText(limitBps),
    most: groupedText(most),
    minutes: minutesText(ageSeconds),
    closed: closedHours.kind,
    closedLimit: closedHours.kind === ClosedHoursKind.Limit ? percentText(closedHours.maxShortfallBps) : FIRST_CLOSED_LIMIT,
    window: closedHours.kind === ClosedHoursKind.None ? CLOSED_WINDOW : closedHours.window,
    soroswap: venues.includes(soroswap),
    otherVenues: venues.filter((venue) => venue !== soroswap),
  };
}

/** What the form asks for, or `null` while a number in it cannot be read. `wrongsOf` says what the contract would refuse. */
export function termsIn(form: LimitForm, decimals: number, soroswap: string): LimitTerms | null {
  const [limitBps, most, ageSeconds] = [bpsIn(form.limit), numberIn(form.most, decimals), secondsIn(form.minutes)];
  const closedHours = closedHoursIn(form);
  if (limitBps === null || most === null || ageSeconds === null || closedHours === null) {
    return null;
  }

  return { limitBps, most, ageSeconds, closedHours, venues: [...form.otherVenues, ...(form.soroswap ? [soroswap] : [])] };
}

/** The closed hours the form asks for, or `null` while their own limit cannot be read. */
export function closedHoursIn({ closed, closedLimit, window }: LimitForm): ClosedHours | null {
  if (closed !== ClosedHoursKind.Limit) {
    return closed === ClosedHoursKind.None ? { kind: closed } : { kind: closed, window };
  }

  const maxShortfallBps = bpsIn(closedLimit);

  return maxShortfallBps === null ? null : { kind: closed, window, maxShortfallBps };
}
