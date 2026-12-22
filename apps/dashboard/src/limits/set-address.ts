import type { Direction } from '@fair-fx/core';
import { directionParam, firstValue } from '../view/index.ts';
import { numberIn } from './numbers.ts';

/** What the address of the page that sets a limit asks for. */
export interface SetAsked {
  readonly direction: Direction;
  /** The amount of the swap that needs the limit. */
  readonly amount: string | null;
  /** Whether a swap asked for it, and waits. */
  readonly forSwap: boolean;
}

type Query = Readonly<Record<string, string | string[] | undefined>>;

const FROM_SWAP = 'swap';
const AMOUNT_DIGITS = 7;

export function setAsked(query: Query): SetAsked {
  return {
    direction: directionParam(query['direction']),
    amount: numberIn(firstValue(query['amount']) ?? '', AMOUNT_DIGITS),
    forSwap: firstValue(query['from']) === FROM_SWAP,
  };
}

export function setHref(direction: Direction): string {
  return `/limits/set?${new URLSearchParams({ direction })}`;
}

/** The swap for the direction, with its amount when one waits. */
export function swapHref({ direction, amount }: Pick<SetAsked, 'direction' | 'amount'>): string {
  return `/swap?${new URLSearchParams({ direction, ...(amount === null ? {} : { amount }) })}`;
}

/** Where the page leads when the limit is set, or not: the swap that asked for it, or the limits. */
export function leaveHref(asked: SetAsked): string {
  return asked.forSwap ? swapHref(asked) : '/limits';
}
