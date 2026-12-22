import { formatDecimalAmount } from '@fair-fx/core';
import { amountOf, unitsOf } from './amount.ts';
import { CENTS } from './swap.constants.ts';

/** As many decimals as any token of a pair has. */
const FINEST = 18;

/** "12400" as "12,400". */
export function grouped(whole: string): string {
  return whole.replace(/\B(?=(\d{3})+$)/g, ',');
}

/** An amount with every digit it has: "925.8478000" is "925.8478". For what a wallet shows too. */
export function exact(amount: string): string {
  const [whole = '0', fraction] = (amountOf(amount) ?? '0').split('.');

  return fraction === undefined ? grouped(whole) : `${grouped(whole)}.${fraction}`;
}

/**
 * An amount cut to cents, never rounded up, since a floor must not promise more than it holds: "925.8478" is
 * "925.84". One under a cent keeps its digits, or it would read as nothing.
 */
export function money(amount: string): string {
  const [whole = '0', fraction = ''] = amount.split('.');
  const cents = fraction.slice(0, CENTS).padEnd(CENTS, '0');

  return amountOf(`${whole}.${cents}`) === null && amountOf(amount) !== null ? exact(amount) : `${grouped(whole)}.${cents}`;
}

/** `a` minus `b`, as a decimal without its sign, and whether it is below zero. */
export function difference(a: string, b: string): { readonly by: string; readonly less: boolean } {
  const by = unitsOf(a, FINEST) - unitsOf(b, FINEST);

  return { by: formatDecimalAmount(by < 0n ? -by : by, FINEST), less: by < 0n };
}
