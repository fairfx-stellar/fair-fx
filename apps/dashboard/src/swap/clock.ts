const CLOCK = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC' });

/** A time to the second, since a ledger takes five: "03:53:17 UTC". */
export function secondsClock(iso: string): string {
  return `${CLOCK.format(new Date(iso))} UTC`;
}
