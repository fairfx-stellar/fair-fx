import { Account, BASE_FEE, nativeToScVal, Operation, rpc, TransactionBuilder } from '@stellar/stellar-sdk';
import { submitAndWait } from '@fair-fx/core/stellar';
import { diagnosticEvents, GUARD_ERROR_8_EVENT } from '@fair-fx/core/testing';

const HASH = 'a'.repeat(64);
const LEDGERS = { latestLedger: 100, latestLedgerCloseTime: 1_796_715_000, oldestLedger: 1, oldestLedgerCloseTime: 1_796_000_000 };

describe('submitAndWait', () => {
  const transaction = new TransactionBuilder(new Account('GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y', '1'), {
    fee: BASE_FEE,
    networkPassphrase: 'Test SDF Network ; September 2015',
  })
    .addOperation(Operation.bumpSequence({ bumpTo: '2' }))
    .setTimeout(30)
    .build();
  // A got transaction carries XDR the code never reads, so the fixtures leave it out.
  const got = (answer: object) => () => Promise.resolve(answer as rpc.Api.GetTransactionResponse);
  const sent = (status: rpc.Api.SendTransactionStatus) => () =>
    Promise.resolve({ status, hash: HASH, latestLedger: 100, latestLedgerCloseTime: 1_796_715_000 });

  it('gives the hash and the ledger of an applied transaction, and what its call returned', async () => {
    const returnValue = nativeToScVal(7n, { type: 'i128' });
    const server = {
      sendTransaction: sent('PENDING'),
      pollTransaction: got({ ...LEDGERS, status: 'SUCCESS', ledger: 99, returnValue }),
    };

    const result = await submitAndWait(server, transaction);

    expect(result).toEqual({ transaction: { hash: HASH, ledger: 99 }, returned: 7n });
  });

  it('names the contract error and keeps the transaction when it fails on chain', async () => {
    const failed = { ...LEDGERS, status: 'FAILED', ledger: 99, diagnosticEventsXdr: diagnosticEvents(GUARD_ERROR_8_EVENT) };
    const server = { sendTransaction: sent('PENDING'), pollTransaction: got(failed) };

    const submitting = submitAndWait(server, transaction);

    await expect(submitting).rejects.toMatchObject({
      message: `transaction ${HASH} failed in ledger 99: contract CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K raised error 8`,
      failure: { contract: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K', code: 8 },
      sent: { hash: HASH, ledger: 99 },
    });
  });

  it.each([
    {
      what: 'the network does not accept it',
      server: { sendTransaction: sent('ERROR'), pollTransaction: got({}) },
      says: `the network did not accept transaction ${HASH}: ERROR`,
    },
    {
      what: 'it fails on chain',
      server: {
        sendTransaction: sent('PENDING'),
        pollTransaction: got({ ...LEDGERS, status: 'FAILED', ledger: 99 }),
      },
      says: `transaction ${HASH} failed in ledger 99: the RPC node gave no contract error`,
    },
    {
      what: 'it is not seen in time',
      server: { sendTransaction: sent('PENDING'), pollTransaction: got({ ...LEDGERS, status: 'NOT_FOUND', txHash: HASH }) },
      says: `transaction ${HASH} was not seen within 60 s; look it up before sending again`,
    },
  ])('throws a TransactionError with the hash when $what', async ({ server, says }) => {
    const submitting = submitAndWait(server, transaction);

    await expect(submitting).rejects.toMatchObject({ name: 'TransactionError', message: says });
  });
});
