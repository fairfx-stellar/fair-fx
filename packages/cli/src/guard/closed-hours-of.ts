import { ClosedHoursKind, ConfigError, type ClosedHours, type WeeklyWindow } from '@fair-fx/sdk';

/** The closed hours `--closed` asks for, in `window`, the default closed window of the SDK. */
export function closedHoursOf(kind: ClosedHoursKind, limitBps: number | undefined, window: WeeklyWindow | null): ClosedHours {
  if (kind === ClosedHoursKind.None) {
    return { kind };
  }

  if (window === null) {
    throw new ConfigError(`--closed ${kind} needs a closed window, and the SDK has none by default`);
  }

  return kind === ClosedHoursKind.Refuse ? { kind, window } : { kind, window, maxShortfallBps: limitBps ?? 0 };
}
