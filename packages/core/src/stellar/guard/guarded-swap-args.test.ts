import { nativeToScVal, scValToNative } from '@stellar/stellar-sdk';
import { guardedSwapArgs } from '@fair-fx/core/stellar';

describe('guardedSwapArgs', () => {
  it('lists owner, user as payer and recipient, assets, amount, venue, function and its arguments', () => {
    const swap = {
      key: {
        owner: 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR',
        assetIn: 'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP',
        assetOut: 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3',
      },
      user: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
      amountIn: 1_000_000_000n,
    };
    const call = {
      venue: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
      func: 'swap_exact_tokens_for_tokens',
      args: [nativeToScVal(7n, { type: 'u64' })],
    };

    const args = guardedSwapArgs(swap, call);

    expect(args.map((arg) => scValToNative(arg))).toEqual([
      'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR',
      'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
      'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
      'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP',
      'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3',
      1_000_000_000n,
      'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
      'swap_exact_tokens_for_tokens',
      [7n],
    ]);
  });
});
