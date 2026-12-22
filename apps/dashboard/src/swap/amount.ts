import { parseDecimalAmount } from '@fair-fx/core';
import { MOST_WHOLE_DIGITS } from './swap.constants.ts';

const GROUPED = /^\d{1,3}(,\d{3})+(\.\d*)?$/;

/**
 * What the field holds after `next` was typed or pasted over `before`: digits with one point. A comma that
 * parts thousands goes, as in "12,400.50". Any other is the point of a keyboard that has no other. What is
 * not an amount, or is finer than the token's `decimals`, changes nothing.
 */
export function typedAmount(next: string, before: string, decimals: number): string {
  const bare = next.replace(/\s/g, '');
  const text = GROUPED.test(bare) ? bare.replaceAll(',', '') : bare.replace(',', '.');
  const [, whole = '', fraction = ''] = /^(\d*)(?:\.(\d*))?$/.exec(text) ?? [];
  const taken = /^\d*\.?\d*$/.test(text) && whole.length <= MOST_WHOLE_DIGITS && fraction.length <= decimals;

  return taken ? text : before;
}

/** The typed text as a plain decimal without spare zeros: ".50" is "0.5". `null` for nothing and for zero. */
export function amountOf(typed: string): string | null {
  const [whole = '', fraction = ''] = typed.split('.');
  const wide = whole.replace(/^0+(?=\d)/, '') || '0';
  const fine = fraction.replace(/0+$/, '');
  const amount = fine === '' ? wide : `${wide}.${fine}`;

  return !/^\d+(\.\d+)?$/.test(amount) || amount === '0' ? null : amount;
}

/** `amount` in the smallest unit of a token with `decimals`. */
export function unitsOf(amount: string, decimals: number): bigint {
  return parseDecimalAmount(amount, decimals) ?? 0n;
}
