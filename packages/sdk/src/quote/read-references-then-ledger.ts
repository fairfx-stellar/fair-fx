import type { Fiat, LedgerReading, ReferenceReading } from '@fair-fx/core';
import { readLatestLedger, readReference } from '@fair-fx/core/stellar';
import type { QuotePorts } from './quote.types.ts';

/**
 * The prices of `fiats`, then the latest ledger. The ledger is read after the prices so that its
 * close time is not older than a price it dates.
 */
export async function readReferencesThenLedger(
  ports: QuotePorts,
  fiats: readonly Fiat[],
): Promise<{ readonly references: ReferenceReading[]; readonly ledger: LedgerReading }> {
  const references = await Promise.all(fiats.map((fiat) => readReference(ports.feed, fiat)));
  const ledger = await readLatestLedger(ports.ledger);

  return { references, ledger };
}
