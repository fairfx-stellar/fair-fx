import type { SwapReport } from '@fair-fx/sdk';
import { refusalLine } from './refusal-line.ts';
import { subjectLine } from './subject-line.ts';

/**
 * What `fairfx swap` prints: the swap asked for, then `ALLOWED` with what arrived against the floor and
 * the transaction, or `REFUSED` with the reason and whether a transaction was applied and failed.
 */
export function swapLines(report: SwapReport): string[] {
  const { outcome, input, output } = report;
  const asked = `Swap: ${report.amountIn} ${input.code} to ${output.code} through ${report.venue}, signed by ${report.user}`;
  if ('swap' in outcome) {
    const { swap } = outcome;
    const { floor } = swap;

    return [
      subjectLine(report),
      asked,
      [
        `ALLOWED: spent ${swap.spent} ${input.code}, received ${swap.received} ${output.code}`,
        `shortfall ${swap.shortfallBps} bps`,
        `limit ${floor.limitBps} bps`,
        `floor ${floor.floor} ${output.code}`,
        `market ${floor.marketClosed ? 'closed' : 'open'}`,
      ].join(', '),
      `SENT in ledger ${swap.transaction.ledger}, transaction ${swap.transaction.hash}`,
    ];
  }

  return [subjectLine(report), asked, refusalLine(outcome.refusal, outcome.sent)];
}
