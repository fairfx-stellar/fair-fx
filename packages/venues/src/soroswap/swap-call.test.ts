import { soroswapSwapCall } from '@fair-fx/venues';
import { scValToNative } from '@stellar/stellar-sdk';

describe('soroswapSwapCall', () => {
  it('sells the amount in on the direct pair, pays out to the user, with no router minimum and a 300 s deadline', () => {
    const swap = {
      key: {
        owner: 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR',
        assetIn: 'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP',
        assetOut: 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3',
      },
      user: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
      amountIn: 1_000_000_000n,
    };

    const call = soroswapSwapCall('CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD', swap, 1_796_716_800n);

    expect({ ...call, args: call.args.map((arg) => scValToNative(arg)) }).toEqual({
      venue: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
      func: 'swap_exact_tokens_for_tokens',
      args: [
        1_000_000_000n,
        0n,
        ['CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP', 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3'],
        'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
        1_796_717_100n,
      ],
    });
  });
});
