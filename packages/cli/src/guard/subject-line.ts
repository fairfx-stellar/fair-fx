import type { GuardSubject } from '@fair-fx/sdk';

/** The direction a guard command was asked about and whose policy: `USDC/EURC base_to_quote (USDC to EURC), policy of G...`. */
export function subjectLine(subject: GuardSubject): string {
  return `${subject.pair.id} ${subject.direction} (${subject.input.code} to ${subject.output.code}), policy of ${subject.owner}`;
}
