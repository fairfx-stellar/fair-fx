import {
  ClosedHoursKind,
  formatDecimalAmount,
  type ClosedHours,
  type GuardPolicy,
  type PinnedAsset,
  type PolicyReport,
} from '@fair-fx/sdk';
import { subjectLine } from './subject-line.ts';
import { weeklyTime } from './weekly-time.ts';

/** What `fairfx policy show` prints: the direction, then each setting of the policy, or that there is none. */
export function policyLines(report: PolicyReport): string[] {
  const { policy, input } = report;
  if (policy === null) {
    return [subjectLine(report), 'No policy: the guard refuses every swap in this direction (NoPolicy).'];
  }

  return [subjectLine(report), ...policySettingLines(policy, input)];
}

/** One line per setting of `policy`, amounts in whole units of `input`. */
export function policySettingLines(policy: GuardPolicy, input: PinnedAsset): string[] {
  const maxIn = formatDecimalAmount(policy.maxAmountIn, input.decimals);

  return [
    `Priced as: ${policy.fiatIn} to ${policy.fiatOut}`,
    `Max shortfall: ${policy.maxShortfallBps} bps`,
    `Closed hours: ${closedHoursText(policy.closedHours)}`,
    `Max oracle age: ${policy.maxOracleAge} s`,
    `Max amount in: ${maxIn} ${input.code}${policy.maxAmountIn === 0n ? ' (paused)' : ''}`,
    `Venues: ${policy.venues.length === 0 ? 'none' : policy.venues.join(', ')}`,
  ];
}

/** How a policy treats the closed hours: `Fri 22:00 to Sun 22:00 UTC, limit 300 bps`. */
export function closedHoursText(closedHours: ClosedHours): string {
  if (closedHours.kind === ClosedHoursKind.None) {
    return 'none, the max shortfall applies at every hour';
  }

  const window = `${weeklyTime(closedHours.window.start)} to ${weeklyTime(closedHours.window.end)} UTC`;

  return closedHours.kind === ClosedHoursKind.Refuse
    ? `${window}, every swap refused`
    : `${window}, limit ${closedHours.maxShortfallBps} bps`;
}
