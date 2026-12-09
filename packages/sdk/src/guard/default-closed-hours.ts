import { ClosedHoursKind, DEFAULT_MARKET_HOURS, type ClosedHours } from '@fair-fx/core';

/** What a policy does in closed hours when the request does not say: every swap refused in the default closed window. */
export function defaultClosedHours(): ClosedHours {
  const window = DEFAULT_MARKET_HOURS.closedWindow;

  return window === null ? { kind: ClosedHoursKind.None } : { kind: ClosedHoursKind.Refuse, window };
}
