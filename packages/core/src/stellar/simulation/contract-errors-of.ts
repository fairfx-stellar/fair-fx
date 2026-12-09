import { humanizeEvents, type xdr } from '@stellar/stellar-sdk';
import { contractErrorTopicsSchema } from './contract-failure.schema.ts';
import type { ContractFailure } from './simulation.types.ts';

/** Every contract error in `events` that names its contract, in order. */
export function contractErrorsOf(events: readonly xdr.DiagnosticEvent[]): ContractFailure[] {
  return humanizeEvents([...events]).flatMap((event) => {
    const topics = contractErrorTopicsSchema.safeParse(event.topics);

    return topics.success && event.contractId !== undefined ? [{ contract: event.contractId, code: topics.data[1].code }] : [];
  });
}
