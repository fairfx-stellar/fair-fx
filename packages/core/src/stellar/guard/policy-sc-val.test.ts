import { scValToNative } from '@stellar/stellar-sdk';
import { ClosedHoursKind, readGuardPolicy } from '@fair-fx/core';
import { policyToScVal } from '@fair-fx/core/stellar';
import { buildGuardContract, buildGuardPolicy } from '@fair-fx/core/testing';

const KEY = {
  owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
  assetIn: 'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP',
  assetOut: 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3',
};
const WEEKEND = { start: 424_800, end: 597_600 };

describe('policyToScVal', () => {
  it.each([
    { kind: 'none', closedHours: { kind: ClosedHoursKind.None } as const },
    { kind: 'refuse', closedHours: { kind: ClosedHoursKind.Refuse, window: WEEKEND } as const },
    { kind: 'limit', closedHours: { kind: ClosedHoursKind.Limit, window: WEEKEND, maxShortfallBps: 300 } as const },
  ])('reads back as the same policy, closed hours $kind', async ({ closedHours }) => {
    const policy = buildGuardPolicy({ closedHours });
    const native = scValToNative(policyToScVal(policy));

    const readBack = await readGuardPolicy(buildGuardContract({ getPolicy: () => Promise.resolve(native) }), KEY);

    expect(readBack).toEqual(policy);
  });

  it('writes the struct fields in sorted order, as the host requires', () => {
    const scVal = policyToScVal(buildGuardPolicy());

    const fields = Object.keys(scValToNative(scVal) as object);

    expect(fields).toEqual([
      'closed_hours',
      'decimals_in',
      'decimals_out',
      'fiat_in',
      'fiat_out',
      'max_amount_in',
      'max_oracle_age',
      'max_shortfall_bps',
      'venues',
    ]);
  });
});
