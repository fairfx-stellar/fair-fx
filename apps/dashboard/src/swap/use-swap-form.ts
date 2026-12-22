import { Direction, type VenueId } from '@fair-fx/core';
import { useCallback, useEffect, useState } from 'react';
import { amountOf } from './amount.ts';
import { swapHref } from './links.ts';
import { useSettled } from './use-settled.ts';

/** What the page starts with, from its address. */
export interface FirstChoice {
  readonly direction: Direction;
  readonly typed: string;
  readonly venue: VenueId | null;
}

export interface SwapForm extends FirstChoice {
  readonly setTyped: (typed: string) => void;
  readonly setVenue: (venue: VenueId | null) => void;
  /** Swaps the two tokens. */
  readonly turn: () => void;
  readonly fill: (choice: FirstChoice) => void;
}

/** What the person chooses. It is kept in the address, so that a reload or the way back from the limits shows it again. */
export function useSwapForm(first: FirstChoice): SwapForm {
  const [choice, fill] = useState(first);
  const href = useSettled(swapHref(choice.direction, amountOf(choice.typed), choice.venue));
  useEffect(() => {
    if (href !== null && `${window.location.pathname}${window.location.search}` !== href) {
      window.history.replaceState(null, '', href);
    }
  }, [href]);

  const setTyped = useCallback((typed: string) => fill((now) => ({ ...now, typed })), []);
  const setVenue = useCallback((venue: VenueId | null) => fill((now) => ({ ...now, venue })), []);
  const turn = useCallback(
    () => fill((now) => ({ ...now, direction: now.direction === Direction.BaseToQuote ? Direction.QuoteToBase : Direction.BaseToQuote })),
    [],
  );

  return { ...choice, setTyped, setVenue, turn, fill };
}
