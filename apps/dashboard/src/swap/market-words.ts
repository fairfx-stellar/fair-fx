import { ClosedHoursKind, LedgerStatus, referenceAgeSeconds, ReferenceStatus, type GuardPolicy, type QuoteReport } from '@fair-fx/sdk';
import { reopeningWords } from '../display/index.ts';

const SECONDS_PER_MINUTE = 60;

/** When the limit lets swaps through again: "Sunday at 22:00 UTC". */
export function closedUntil(policy: GuardPolicy | null | undefined): string {
  const hours = policy?.closedHours;

  return reopeningWords(hours === undefined || hours.kind === ClosedHoursKind.None ? undefined : hours.window.end);
}

/** How old the oldest FX price is, in whole minutes, by the clock of the network. `null` when that is not known. */
export function rateAgeMinutes({ ledger, references }: QuoteReport): number | null {
  if (ledger.status !== LedgerStatus.Ok) {
    return null;
  }

  const ages = references.flatMap((price) => (price.status === ReferenceStatus.Ok ? (referenceAgeSeconds(price, ledger.closeTime) ?? []) : []));

  return ages.length === 0 ? null : Math.floor(Math.max(...ages) / SECONDS_PER_MINUTE);
}

/** The most minutes the limit lets an FX price be old. */
export function mostMinutes(policy: GuardPolicy): number {
  return Math.floor(Number(policy.maxOracleAge) / SECONDS_PER_MINUTE);
}
