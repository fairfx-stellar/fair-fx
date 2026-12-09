import { ClosedHoursKind, type ClosedHours, type GuardPolicy, type WeeklyWindow } from '@fair-fx/core';
import { LOOSER_CLOSED_BPS } from './matrix.constants.ts';

/** Closed hours that refuse every swap in `window`. */
export function refuseIn(window: WeeklyWindow): ClosedHours {
  return { kind: ClosedHoursKind.Refuse, window };
}

/** Closed hours that apply, in `window`, a limit looser than `current`'s normal one. */
export function looserLimitIn(window: WeeklyWindow, current: GuardPolicy): ClosedHours {
  return { kind: ClosedHoursKind.Limit, window, maxShortfallBps: current.maxShortfallBps + LOOSER_CLOSED_BPS };
}

/** `current` with closed hours in `window` that keep its normal limit, so they change no swap. */
export function withSameLimitIn(window: WeeklyWindow, current: GuardPolicy): GuardPolicy {
  return { ...current, closedHours: { kind: ClosedHoursKind.Limit, window, maxShortfallBps: current.maxShortfallBps } };
}
