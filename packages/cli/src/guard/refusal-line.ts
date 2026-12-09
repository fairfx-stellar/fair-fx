import type { GuardRefusal, SentTransaction } from '@fair-fx/sdk';

/**
 * The line of a refusal: nothing was signed or sent when the guard refused in simulation, or the transaction
 * when the network applied it and the guard made it fail.
 */
export function refusalLine(refusal: GuardRefusal, sent: SentTransaction | undefined): string {
  return sent === undefined
    ? `REFUSED: ${refusal}, nothing was signed or sent`
    : `REFUSED: ${refusal} in ledger ${sent.ledger}, transaction ${sent.hash}: the fee was paid, nothing else changed`;
}
