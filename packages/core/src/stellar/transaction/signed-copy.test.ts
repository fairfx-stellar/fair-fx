import { Account, BASE_FEE, Keypair, Operation, TransactionBuilder } from '@stellar/stellar-sdk';
import { keypairSigner, SignerError, signedCopy } from '@fair-fx/core/stellar';

const PASSPHRASE = 'Test SDF Network ; September 2015';
const SOURCE = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';

describe('signedCopy', () => {
  const transactionWithFee = (fee: string) =>
    new TransactionBuilder(new Account(SOURCE, '1'), { fee, networkPassphrase: PASSPHRASE })
      .addOperation(Operation.bumpSequence({ bumpTo: '2' }))
      .setTimeout(30)
      .build();

  it('returns the transaction the signer signed', async () => {
    const prepared = transactionWithFee(BASE_FEE);
    const { signer } = keypairSigner(Keypair.random().secret());

    const signed = signedCopy(prepared, await signer(prepared.toXDR(), PASSPHRASE), PASSPHRASE);

    expect(signed.hash()).toEqual(prepared.hash());
    expect(signed.signatures).toHaveLength(1);
  });

  it('refuses a transaction the signer changed', () => {
    const prepared = transactionWithFee(BASE_FEE);
    const changed = transactionWithFee('1000000');
    changed.sign(Keypair.random());

    const copying = () => signedCopy(prepared, changed.toXDR(), PASSPHRASE);

    expect(copying).toThrow(new SignerError('the signer returned another transaction than the one it was given'));
  });

  it('refuses the transaction back unsigned', () => {
    const prepared = transactionWithFee(BASE_FEE);

    const copying = () => signedCopy(prepared, prepared.toXDR(), PASSPHRASE);

    expect(copying).toThrow(new SignerError('the signer returned the transaction unsigned'));
  });
});

describe('keypairSigner', () => {
  it('signs for the account of the key', () => {
    const keypair = Keypair.random();

    const { account } = keypairSigner(keypair.secret());

    expect(account).toBe(keypair.publicKey());
  });

  it('refuses a key that does not parse, without repeating it', () => {
    const secret = 'SNOTAKEY1234';

    const reading = () => keypairSigner(secret);

    expect(reading).toThrow(new SignerError('the secret key is not a Stellar secret key (S...)'));
  });
});
