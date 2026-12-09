import { GuardRefusal } from '@fair-fx/core';
import { guardRefusalOf, SimulationError, TransactionError } from '@fair-fx/core/stellar';

describe('guardRefusalOf', () => {
  it('turns an error the guard raised into its refusal', () => {
    const error = new SimulationError('HostError: Error(Contract, #8)', { failure: { contract: 'CGUARD', code: 8 } });

    const mapped = guardRefusalOf(error, 'CGUARD');

    expect(mapped).toMatchObject({ name: 'GuardRefusalError', refusal: GuardRefusal.BelowFloor });
  });

  it('keeps the transaction of a refusal the network applied', () => {
    const sent = { hash: 'a'.repeat(64), ledger: 99 };
    const error = new TransactionError('transaction failed', { failure: { contract: 'CGUARD', code: 8 }, sent });

    const mapped = guardRefusalOf(error, 'CGUARD');

    expect(mapped).toMatchObject({ name: 'GuardRefusalError', refusal: GuardRefusal.BelowFloor, sent });
  });

  it.each([
    {
      reason: 'a token raised a code the guard also uses',
      error: new SimulationError('HostError: Error(Contract, #10)', { failure: { contract: 'CTOKEN', code: 10 } }),
    },
    {
      reason: 'the guard raised a code it does not have',
      error: new SimulationError('HostError: Error(Contract, #99)', { failure: { contract: 'CGUARD', code: 99 } }),
    },
    { reason: 'the RPC node named no contract', error: new SimulationError('HostError: Error(Contract, #8)') },
    { reason: 'the call never reached the network', error: new Error('fetch failed') },
  ])('keeps the error as it is when $reason', ({ error }) => {
    const mapped = guardRefusalOf(error, 'CGUARD');

    expect(mapped).toBe(error);
  });
});
