import { secondOfWeek } from './second-of-week.ts';
import type { WeeklyWindow } from './market.types.ts';

/** Whether `nowSeconds` (Unix seconds) falls inside the weekly `closedWindow`. Never, when there is none. */
export function isMarketClosed(closedWindow: WeeklyWindow | null, nowSeconds: number): boolean {
  if (closedWindow === null) {
    return false;
  }

  const { start, end } = closedWindow;
  const second = secondOfWeek(nowSeconds);

  return start < end ? start <= second && second < end : second >= start || second < end;
}
