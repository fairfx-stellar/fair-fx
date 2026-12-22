import { parseDecimalAmount } from '@fair-fx/core';
import { LARGEST_AMOUNT, MINUTE_DIGITS, PERCENT_DIGITS } from './limits.constants.ts';

/** A number as people type it: digits, commas only between thousands, and a point before the decimals. */
const TYPED = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?$/;
const SECONDS_PER_MINUTE = 60;
const BPS_PER_PERCENT = 100;

/**
 * `text` as a plain decimal number with at most `digits` decimals, or `null`. A comma that is not between
 * thousands is refused: "1,5" means 1.5 to some and 15 to a parser that drops commas.
 */
export function numberIn(text: string, digits: number): string | null {
  const match = TYPED.exec(text.trim());
  if (match === null) {
    return null;
  }

  const [, whole, decimals = ''] = match;
  const plain = whole.replaceAll(',', '');

  return decimals.length > digits ? null : decimals === '' ? plain : `${plain}.${decimals}`;
}

/** The basis points of a percentage as typed, or `null`. */
export function bpsIn(text: string): number | null {
  const percent = numberIn(text, PERCENT_DIGITS);

  return percent === null ? null : Math.round(Number(percent) * BPS_PER_PERCENT);
}

/** The seconds of a number of minutes as typed, or `null`. */
export function secondsIn(text: string): number | null {
  const minutes = numberIn(text, MINUTE_DIGITS);

  return minutes === null ? null : Math.round(Number(minutes) * SECONDS_PER_MINUTE);
}

/** Basis points as a person types them: 50 is "0.5". */
export function percentText(bps: number): string {
  return String(bps / BPS_PER_PERCENT);
}

/** Seconds as a person types them in minutes: 900 is "15". `secondsIn` gives the same seconds back. */
export function minutesText(seconds: number): string {
  return String(Number((seconds / SECONDS_PER_MINUTE).toFixed(MINUTE_DIGITS)));
}

/** A plain decimal number with commas between thousands and no zeros at its end: "25000.0000000" is "25,000". */
export function groupedText(decimal: string): string {
  const [whole = '0', fraction = ''] = decimal.split('.');
  const digits = fraction.replace(/0+$/, '');

  return `${BigInt(whole).toLocaleString('en-US')}${digits === '' ? '' : `.${digits}`}`;
}

/** Whether the contract has room for `amount` of a token with `decimals` decimals. */
export function fitsContract(amount: string, decimals: number): boolean {
  return (parseDecimalAmount(amount, decimals) ?? 0n) <= LARGEST_AMOUNT;
}
