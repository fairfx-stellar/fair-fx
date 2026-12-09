import { ClosedHoursKind, Direction, GuardRefusal, GuardRefusalError } from '@fair-fx/core';
import { buildPair } from '@fair-fx/core/testing';
import { RequestError, setPolicy } from '@fair-fx/sdk';
import { buildGuardWritePorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const USDC = 'CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75';
const EURC = 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV';
const ROUTER = 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD';

describe('setPolicy', () => {
  const request = { owner: OWNER, pair: 'USDC/EURC', direction: Direction.QuoteToBase, maxShortfallBps: 100, maxAmount: '1000' };

  it('sends the policy for the direction, priced and scaled as the pair is configured, with the defaults filled', async () => {
    const setPolicyCall = vi.fn(() => Promise.resolve({ hash: 'a'.repeat(64), ledger: 1_234_567 }));

    const report = await setPolicy(buildGuardWritePorts({ setPolicy: setPolicyCall }), PAIRS, request);

    expect(setPolicyCall).toHaveBeenCalledWith(
      { owner: OWNER, assetIn: EURC, assetOut: USDC },
      {
        fiatIn: 'EUR',
        fiatOut: 'USD',
        decimalsIn: 7,
        decimalsOut: 7,
        maxShortfallBps: 100,
        maxOracleAge: 900n,
        closedHours: { kind: ClosedHoursKind.Refuse, window: { start: 421_200, end: 597_600 } },
        maxAmountIn: 10_000_000_000n,
        venues: [],
      },
    );
    expect(report.outcome).toEqual({ value: { hash: 'a'.repeat(64), ledger: 1_234_567 } });
  });

  it('sends the closed hours, oracle age and venues the request names', async () => {
    const setPolicyCall = vi.fn(() => Promise.resolve({ hash: 'a'.repeat(64), ledger: 1_234_567 }));
    const closedHours = { kind: ClosedHoursKind.Limit, window: { start: 424_800, end: 597_600 }, maxShortfallBps: 300 } as const;

    const report = await setPolicy(buildGuardWritePorts({ setPolicy: setPolicyCall }), PAIRS, {
      ...request,
      maxOracleAge: 600,
      closedHours,
      venues: [ROUTER],
    });

    expect(report.policy).toMatchObject({ maxOracleAge: 600n, closedHours, venues: [ROUTER] });
  });

  it('gives the refusal when the guard does not accept the policy', async () => {
    const ports = buildGuardWritePorts({ setPolicy: () => Promise.reject(new GuardRefusalError(GuardRefusal.InvalidPolicy)) });

    const report = await setPolicy(ports, PAIRS, { ...request, maxShortfallBps: 10_001 });

    expect(report.outcome).toEqual({ refusal: GuardRefusal.InvalidPolicy });
  });

  it.each([
    { what: 'a venue that is not a contract ID', patch: { venues: [OWNER] }, says: `venue ${OWNER} is not a contract ID (C...)` },
    { what: 'a limit that is not a whole number', patch: { maxShortfallBps: 2.5 }, says: 'max shortfall bps 2.5 is not a whole number of zero or more' },
    { what: 'a negative max amount', patch: { maxAmount: '-1' }, says: 'max amount -1 is not a number of EURC of zero or more' },
  ])('refuses $what before sending', async ({ patch, says }) => {
    const setPolicyCall = vi.fn();

    const sending = setPolicy(buildGuardWritePorts({ setPolicy: setPolicyCall }), PAIRS, { ...request, ...patch });

    await expect(sending).rejects.toThrow(new RequestError(says));
    expect(setPolicyCall).not.toHaveBeenCalled();
  });
});
