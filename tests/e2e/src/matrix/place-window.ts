import { SECONDS_PER_WEEK, type WeeklyWindow } from '@fair-fx/core';
import { RunError } from '../run/index.ts';
import { WindowPlacement } from './closed-hours.types.ts';
import { WINDOW_MARGIN_SECONDS } from './matrix.constants.ts';

/**
 * The closed window `placement` puts around `second`, a second of the week. Its ends sit one or two
 * margins from it, so every window has a length and ends inside the week, and a wrapping one has
 * `start > end`. Too close to the week boundary for that, it throws a RunError.
 */
export function placeWindow(placement: WindowPlacement, second: number): WeeklyWindow {
  const margin = WINDOW_MARGIN_SECONDS;
  if (second < 2 * margin || second + 2 * margin >= SECONDS_PER_WEEK) {
    throw new RunError(`the ledger time, second ${second} of the week, is too close to the week boundary to place a closed window`);
  }

  switch (placement) {
    case WindowPlacement.Around:
      return { start: second - margin, end: second + margin };
    case WindowPlacement.WrapsAfterStart:
      return { start: second - margin, end: second - 2 * margin };
    case WindowPlacement.WrapsBeforeEnd:
      return { start: second + 2 * margin, end: second + margin };
    case WindowPlacement.WrapsAround:
      return { start: second + margin, end: second - margin };
  }
}
