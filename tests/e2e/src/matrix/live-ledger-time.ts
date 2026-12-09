import { LedgerStatus } from '@fair-fx/core';
import { readLatestLedger, sorobanLedgerSource } from '@fair-fx/core/stellar';
import { RunError, type E2eRun } from '../run/index.ts';

/** When the latest ledger of the run's network closed, in Unix seconds. A failed read is a RunError, never the local clock. */
export async function liveLedgerTime(run: E2eRun): Promise<number> {
  const reading = await readLatestLedger(sorobanLedgerSource(run.endpoints));
  if (reading.status !== LedgerStatus.Ok) {
    throw new RunError(`the latest ledger could not be read: ${reading.reason}`);
  }

  return reading.closeTime;
}
