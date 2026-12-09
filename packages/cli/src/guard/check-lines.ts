import type { CheckReport } from '@fair-fx/sdk';
import { subjectLine } from './subject-line.ts';

/**
 * What `fairfx check` prints: the swap, then `ALLOWED` or `REFUSED` with the reason, followed by the
 * shortfall, the limit in force and the floor when the guard gave one:
 * `REFUSED: BelowFloor, shortfall 222 bps, limit 50 bps, floor 91.5784630 EURC, market open`.
 */
export function checkLines(report: CheckReport): string[] {
  const { floor, output } = report;
  const verdict = report.refusal === null ? 'ALLOWED' : `REFUSED: ${report.refusal}`;
  const shortfall = report.shortfallBps === null ? [] : [`shortfall ${report.shortfallBps} bps`];
  const limits =
    floor === null
      ? []
      : [`limit ${floor.limitBps} bps`, `floor ${floor.floor} ${output.code}`, `market ${floor.marketClosed ? 'closed' : 'open'}`];

  return [
    subjectLine(report),
    `Swap: ${report.amountIn} ${report.input.code} for ${report.amountOut} ${output.code}`,
    [verdict, ...shortfall, ...limits].join(', '),
  ];
}
