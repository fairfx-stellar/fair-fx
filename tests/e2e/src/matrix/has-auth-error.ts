import type { xdr } from '@stellar/stellar-sdk';

/** Whether `events` hold an authorization error, as the host raises for a `require_auth` nobody signed. */
export function hasAuthError(events: readonly xdr.DiagnosticEvent[]): boolean {
  return events.some(({ event }) =>
    event.body.v0.topics.some((topic) => topic.type === 'scvError' && topic.error.type === 'sceAuth'),
  );
}
