import type { FloorReport } from '@fair-fx/sdk';
import { floorText, pricesText } from './floor-text.ts';
import { subjectLine } from './subject-line.ts';

/** What `fairfx floor` prints: the amount, its worth at the FX rate and the floor, or why the guard refused. */
export function floorLines(report: FloorReport): string[] {
  const { outcome, output } = report;
  const amount = `Amount in: ${report.amountIn} ${report.input.code}`;
  if ('refusal' in outcome) {
    return [subjectLine(report), amount, `REFUSED: ${outcome.refusal}`];
  }

  return [
    subjectLine(report),
    amount,
    `At the FX rate: ${outcome.floor.refOut} ${output.code}, ${pricesText(outcome.floor)}`,
    `Floor: ${floorText(outcome.floor, output)}`,
  ];
}
