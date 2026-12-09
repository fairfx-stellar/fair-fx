import { Account, Keypair, rpc, Transaction, TransactionBuilder } from '@stellar/stellar-sdk';
import { ConfigError, UnderDestMinError, type PathPayment, type Signer } from '@fair-fx/core';
import { keypairSigner, pathPayerOn, SignerError, TransactionError } from '@fair-fx/core/stellar';
import {
  EURC,
  PATH_PAYMENT_FILLED_RESULT,
  PATH_PAYMENT_UNDER_DEST_MIN_RESULT,
  TOO_LATE_RESULT,
  transactionResult,
  USDC,
} from '@fair-fx/core/testing';

// The pinned assets of the factory are the mainnet SACs.
const PASSPHRASE = 'Public Global Stellar Network ; September 2015';
const USER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const HASH = 'c'.repeat(64);
const SENT = { hash: HASH, ledger: 6_152_878 };
const PAYMENT: PathPayment = { user: USER, send: USDC, sendAmount: 20_000_000n, receive: EURC, destMin: 18_000_000n, path: [] };

describe('pathPayerOn', () => {
  const now = () => new Date('2026-12-09T03:00:00Z'); // Unix seconds 1_796_785_200
  const { signer } = keypairSigner(Keypair.random().secret());
  // An applied transaction carries XDR the payer never reads, so the fixtures leave it out.
  const serverApplying = (status: 'SUCCESS' | 'FAILED', result: string) => ({
    getAccount: () => Promise.resolve(new Account(USER, '1')),
    sendTransaction: () => Promise.resolve({ status: 'PENDING' as const, hash: HASH, latestLedger: 6_152_877, latestLedgerCloseTime: 1_796_785_195 }),
    pollTransaction: () =>
      Promise.resolve({ status, ledger: SENT.ledger, resultXdr: transactionResult(result) } as rpc.Api.GetTransactionResponse),
  });

  it('gives the transaction and what the network delivered when the payment fills', async () => {
    const payer = pathPayerOn(serverApplying('SUCCESS', PATH_PAYMENT_FILLED_RESULT), PASSPHRASE, signer, now);

    const paid = await payer.pay(PAYMENT);

    expect(paid).toEqual({ transaction: SENT, received: 18_370_989n });
  });

  it('signs a transaction that expires 30 s after now', async () => {
    const signed: string[] = [];
    const recording: Signer = (transactionXdr, passphrase) => {
      signed.push(transactionXdr);

      return signer(transactionXdr, passphrase);
    };

    const payer = pathPayerOn(serverApplying('SUCCESS', PATH_PAYMENT_FILLED_RESULT), PASSPHRASE, recording, now);

    await payer.pay(PAYMENT);

    expect(signed.map((transaction) => new Transaction(transaction, PASSPHRASE).timeBounds)).toEqual([
      { minTime: '0', maxTime: '1796785230' },
    ]);
  });

  it('sends nothing when the signer returns another transaction than the one built', async () => {
    const sentTransactions: Transaction[] = [];
    const server = {
      ...serverApplying('SUCCESS', PATH_PAYMENT_FILLED_RESULT),
      sendTransaction: (transaction: Transaction) => {
        sentTransactions.push(transaction);

        return Promise.reject(new Error('a changed transaction was sent'));
      },
    };
    const changing: Signer = (transactionXdr, passphrase) => {
      const changed = TransactionBuilder.cloneFrom(new Transaction(transactionXdr, passphrase), { fee: '1000000' }).build();
      changed.sign(Keypair.random());

      return Promise.resolve(changed.toXDR());
    };

    const payer = pathPayerOn(server, PASSPHRASE, changing, now);

    const paying = payer.pay(PAYMENT);

    await expect(paying).rejects.toThrow(new SignerError('the signer returned another transaction than the one it was given'));
    expect(sentTransactions).toEqual([]);
  });

  it('rejects with an UnderDestMinError and the transaction when the network fails it at destMin', async () => {
    const payer = pathPayerOn(serverApplying('FAILED', PATH_PAYMENT_UNDER_DEST_MIN_RESULT), PASSPHRASE, signer, now);

    const paying = payer.pay(PAYMENT);

    await expect(paying).rejects.toBeInstanceOf(UnderDestMinError);
    await expect(paying).rejects.toMatchObject({
      message: `transaction ${HASH} failed in ledger 6152878: pathPaymentStrictSendUnderDestmin`,
      sent: SENT,
    });
  });

  it('rejects with a TransactionError naming the result code when the transaction fails for another reason', async () => {
    const payer = pathPayerOn(serverApplying('FAILED', TOO_LATE_RESULT), PASSPHRASE, signer, now);

    const paying = payer.pay(PAYMENT);

    await expect(paying).rejects.toBeInstanceOf(TransactionError);
    await expect(paying).rejects.toMatchObject({ message: `transaction ${HASH} failed in ledger 6152878: txTooLate`, sent: SENT });
  });

  it('refuses, before signing, a token whose pinned contract is not the SAC of its code and issuer', async () => {
    const signed: string[] = [];
    const recording: Signer = (transactionXdr, passphrase) => {
      signed.push(transactionXdr);

      return signer(transactionXdr, passphrase);
    };

    const payer = pathPayerOn(serverApplying('SUCCESS', PATH_PAYMENT_FILLED_RESULT), PASSPHRASE, recording, now);

    const paying = payer.pay({ ...PAYMENT, receive: { ...EURC, contract: USDC.contract } });

    await expect(paying).rejects.toBeInstanceOf(ConfigError);
    expect(signed).toEqual([]);
  });
});
