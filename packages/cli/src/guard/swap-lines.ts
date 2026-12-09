import { GuardMode, type SwapReport } from '@fair-fx/sdk';
import { DEST_MIN_LINE } from './guard.constants.ts';
import { refusalLine } from './refusal-line.ts';
import { subjectLine } from './subject-line.ts';

/**
 * What `fairfx swap` prints: the swap asked for, then `ALLOWED` with what arrived against the floor and
 * the transaction, or `REFUSED` with the reason and whether a transaction was applied and failed. A Mode B
 * payment the network failed says that `destMin` failed it, not the guard.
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

  const refused = [subjectLine(report), asked, refusalLine(outcome.refusal, outcome.sent)];

  return report.mode === GuardMode.B && outcome.sent !== undefined ? [...refused, DEST_MIN_LINE] : refused;
}
