import {
  formatDecimalAmount,
  LedgerStatus,
  referenceAgeSeconds,
  ReferenceStatus,
  type LedgerReading,
  type ReferenceReading,
} from '@fair-fx/sdk';
import { MILLISECONDS_PER_SECOND } from './quote.constants.ts';

/**
 * One line for the price of a currency in `base`: the price, when the feed set it, and its age at the
 * close of `ledger`. A read that gave no price says why.
 */
export function referenceLine(reading: ReferenceReading, base: string, ledger: LedgerReading): string {
  if (reading.status !== ReferenceStatus.Ok) {
    return `Reference ${reading.fiat}: ${reading.status}${'reason' in reading ? `, ${reading.reason}` : ''}`;
  }

  const price = `Reference ${reading.fiat} ${formatDecimalAmount(reading.price, reading.decimals)} ${base}`;
  if (reading.oracleTime === null) {
    return price;
  }

  const setAt = new Date(reading.oracleTime * MILLISECONDS_PER_SECOND).toISOString();
  const age =
    ledger.status === LedgerStatus.Ok
      ? `${referenceAgeSeconds(reading, ledger.closeTime)} s old at ledger ${ledger.sequence}`
      : `ledger ${ledger.status}: ${ledger.reason}`;

  return `${price}, set ${setAt}, ${age}`;
}
