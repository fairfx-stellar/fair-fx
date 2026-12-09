import { Operation } from '@stellar/stellar-sdk';
import type { PathPayment } from '@fair-fx/core';
import { pathPaymentOperation } from '@fair-fx/core/stellar';
import { EURC, USDC } from '@fair-fx/core/testing';

const USER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const PAYMENT: PathPayment = { user: USER, send: USDC, sendAmount: 20_000_000n, receive: EURC, destMin: 18_000_001n, path: ['native'] };

describe('pathPaymentOperation', () => {
  it('pays the user back with both amounts written exactly from the smallest unit', () => {
    const operation = Operation.fromXDRObject(pathPaymentOperation(PAYMENT));

    expect(operation).toMatchObject({
      type: 'pathPaymentStrictSend',
      sendAsset: { code: 'USDC', issuer: USDC.issuer },
      sendAmount: '2.0000000',
      destination: USER,
      destAsset: { code: 'EURC', issuer: EURC.issuer },
      destMin: '1.8000001',
      path: [{ code: 'XLM', issuer: undefined }],
    });
  });

  it('refuses a token whose amounts do not have the 7 decimals of a classic asset', () => {
    const payment = { ...PAYMENT, receive: { ...EURC, decimals: 6 } };

    const building = () => pathPaymentOperation(payment);

    expect(building).toThrow(new RangeError('EURC has 6 decimals, a classic payment takes 7'));
  });
});
