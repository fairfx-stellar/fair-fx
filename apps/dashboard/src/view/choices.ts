import { Direction } from '@fair-fx/core';
import type { ApiPair } from '@fair-fx/api-schema';
import { HistoryRange } from '../api/index.ts';
import { formatAmount, LIMITS_BPS, percentOf, swapTokens } from '../display/index.ts';
import type { ChoiceOption } from './view.types.ts';

/** Both directions of `pair`, as short as a choice side by side: "USDC→EURC". */
export function directionOptions(pair: ApiPair): ChoiceOption[] {
  return [Direction.BaseToQuote, Direction.QuoteToBase].map((direction) => {
    const { input, output } = swapTokens(pair, direction);

    return { id: direction, label: `${input}→${output}` };
  });
}

/** The limits a reader can pick: "0.5%", "1%", "2%". */
export function limitOptions(): ChoiceOption[] {
  return LIMITS_BPS.map((limit) => ({ id: String(limit), label: percentOf(limit) }));
}

/** The rungs of the ladder, in the input token: "10,000 USDC". */
export function sizeOptions(ladder: readonly string[], token: string): ChoiceOption[] {
  return ladder.map((size) => ({ id: size, label: `${formatAmount(size)} ${token}` }));
}

/** The ranges a history is shown over. */
export function rangeOptions(): ChoiceOption[] {
  const labels: Record<HistoryRange, string> = {
    [HistoryRange.Day]: '24 h',
    [HistoryRange.Week]: '7 days',
    [HistoryRange.Month]: '30 days',
  };

  return Object.values(HistoryRange).map((range) => ({ id: range, label: labels[range] }));
}
