import { ClosedHoursKind } from '@fair-fx/core';
import { LEAST_AGE_SECONDS, MOST_BPS, MOST_VENUES } from './limits.constants.ts';
import { LimitField, type LimitForm } from './limits.types.ts';
import { bpsIn, fitsContract, numberIn, secondsIn } from './numbers.ts';

/** Why the main button cannot be used, in its label. */
const CORRECT: Record<LimitField, string> = {
  [LimitField.Limit]: 'Correct how far below',
  [LimitField.Most]: 'Correct the most in one swap',
  [LimitField.Minutes]: 'Correct the oldest FX rate',
  [LimitField.ClosedLimit]: 'Correct the limit for closed hours',
  [LimitField.Venues]: 'Too many venues allowed',
};

/** What is wrong with a percentage, if anything. The contract takes 0 to 100 percent. */
export function percentWrong(text: string): string | undefined {
  const bps = bpsIn(text);
  if (bps === null) {
    return 'Write a percentage such as 1 or 0.25';
  }

  return bps > MOST_BPS ? '100% at most' : undefined;
}

/** What is wrong with the most in one swap, if anything. Nothing is allowed: it pauses the direction. */
export function mostWrong(text: string, decimals: number): string | undefined {
  const amount = numberIn(text, decimals);
  if (amount === null) {
    return numberIn(text, Infinity) === null ? 'Write an amount such as 25,000' : `${decimals} decimals at most`;
  }

  return fitsContract(amount, decimals) ? undefined : 'The contract cannot hold an amount this large';
}

/** What is wrong with the age of the FX rate, if anything. */
export function minutesWrong(text: string): string | undefined {
  const seconds = secondsIn(text);
  if (seconds === null) {
    return 'Write minutes such as 15';
  }

  if (seconds < LEAST_AGE_SECONDS) {
    return '6 minutes or more: a new rate comes every 5';
  }

  return Number.isSafeInteger(seconds) ? undefined : 'Use fewer minutes';
}

/** Everything the contract would refuse in the form, so that nobody signs for it. */
export function wrongsOf(form: LimitForm, decimals: number): Partial<Record<LimitField, string>> {
  const venues = form.otherVenues.length + (form.soroswap ? 1 : 0);
  const wrongs: [LimitField, string | undefined][] = [
    [LimitField.Limit, percentWrong(form.limit)],
    [LimitField.Most, mostWrong(form.most, decimals)],
    [LimitField.Minutes, minutesWrong(form.minutes)],
    [LimitField.ClosedLimit, form.closed === ClosedHoursKind.Limit ? percentWrong(form.closedLimit) : undefined],
    [LimitField.Venues, venues > MOST_VENUES ? `The contract takes ${MOST_VENUES} venues at most` : undefined],
  ];

  return Object.fromEntries(wrongs.filter(([, words]) => words !== undefined));
}

/** Why the form cannot be signed yet, by the first field that is wrong. `null` when nothing is. */
export function blockedWords(wrongs: Partial<Record<LimitField, string>>): string | null {
  const first = Object.values(LimitField).find((field) => wrongs[field] !== undefined);

  return first === undefined ? null : CORRECT[first];
}
