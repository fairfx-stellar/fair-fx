import { Direction } from '@fair-fx/core';
import { HistoryRange } from '../api/index.ts';
import { DEFAULT_LIMIT_BPS, LIMITS_BPS } from '../display/index.ts';

/** The first value of a query parameter, if any. */
export function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** The direction in the address, base to quote unless it names the other. */
export function directionParam(value: string | string[] | undefined): Direction {
  return firstValue(value) === Direction.QuoteToBase ? Direction.QuoteToBase : Direction.BaseToQuote;
}

/** The limit in the address, in basis points: one of the limits a reader can pick, 1 % otherwise. */
export function limitParam(value: string | string[] | undefined): number {
  const asked = Number(firstValue(value));

  return LIMITS_BPS.find((limit) => limit === asked) ?? DEFAULT_LIMIT_BPS;
}

/** The size in the address: a rung of `ladder`, `fallback` otherwise. */
export function sizeParam(value: string | string[] | undefined, ladder: readonly string[], fallback: string): string {
  const asked = firstValue(value);

  return asked !== undefined && ladder.includes(asked) ? asked : fallback;
}

/** The range of a history in the address, 7 days unless it names another. */
export function rangeParam(value: string | string[] | undefined): HistoryRange {
  const asked = firstValue(value);

  return Object.values(HistoryRange).find((range) => range === asked) ?? HistoryRange.Week;
}
