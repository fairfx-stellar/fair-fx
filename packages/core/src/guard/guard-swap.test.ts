import { GuardRefusal, GuardRefusalError, swapThroughGuard } from '@fair-fx/core';
import { buildGuardSwapper } from '@fair-fx/core/testing';

const SWAP = {
  key: {
    owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
    assetIn: 'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP',
    assetOut: 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3',
  },
  user: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
  amountIn: 1_000_000_000n,
};

describe('swapThroughGuard', () => {
  it('gives what the guard measured, with camelCase fields, and the applied transaction', async () => {
    const swapper = buildGuardSwapper();

    const outcome = await swapThroughGuard(swapper, SWAP);

    expect(outcome).toEqual({
      value: {
        result: {
          spent: 1_000_000_000n,
          received: 916_784_138n,
          refOut: 920_387_000n,
          floor: 915_785_065n,
          oracleTime: 1_796_716_800n,
          marketClosed: false,
        },
        transaction: { hash: 'a'.repeat(64), ledger: 1_234_567 },
      },
    });
  });

  it('keeps the transaction of a refusal the network applied', async () => {
    const sent = { hash: 'b'.repeat(64), ledger: 1_234_568 };
    const swapper = buildGuardSwapper(() => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor, { sent })));

    const outcome = await swapThroughGuard(swapper, SWAP);

    expect(outcome).toEqual({ refusal: GuardRefusal.BelowFloor, sent });
  });
});
