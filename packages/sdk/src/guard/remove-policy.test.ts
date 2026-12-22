import { Direction, GuardRefusal, GuardRefusalError } from '@fair-fx/core';
import { buildPair } from '@fair-fx/core/testing';
import { removePolicy, RequestError } from '@fair-fx/sdk';
import { buildGuardWritePorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const USDC = 'CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75';
const EURC = 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV';

describe('removePolicy', () => {
  const request = { owner: OWNER, pair: 'USDC/EURC', direction: Direction.QuoteToBase };

  it('removes the policy of the direction', async () => {
    const removePolicyCall = vi.fn(() => Promise.resolve({ hash: 'b'.repeat(64), ledger: 1_234_567 }));

    const report = await removePolicy(buildGuardWritePorts({ removePolicy: removePolicyCall }), PAIRS, request);

    expect(removePolicyCall).toHaveBeenCalledWith({ owner: OWNER, assetIn: EURC, assetOut: USDC });
    expect(report).toMatchObject({ direction: Direction.QuoteToBase, outcome: { value: { hash: 'b'.repeat(64), ledger: 1_234_567 } } });
  });

  it('gives the refusal when there is no policy, with the transaction when the network applied it', async () => {
    const sent = { hash: 'b'.repeat(64), ledger: 1_234_567 };
    const refusing = (error: GuardRefusalError) => buildGuardWritePorts({ removePolicy: () => Promise.reject(error) });

    const simulated = await removePolicy(refusing(new GuardRefusalError(GuardRefusal.NoPolicy)), PAIRS, request);
    const applied = await removePolicy(refusing(new GuardRefusalError(GuardRefusal.NoPolicy, { sent })), PAIRS, request);

    expect(simulated.outcome).toEqual({ refusal: GuardRefusal.NoPolicy });
    expect(applied.outcome).toEqual({ refusal: GuardRefusal.NoPolicy, sent });
  });

  it('throws what is not a refusal', async () => {
    const ports = buildGuardWritePorts({ removePolicy: () => Promise.reject(new Error('fetch failed')) });

    await expect(removePolicy(ports, PAIRS, request)).rejects.toThrow('fetch failed');
  });

  it('refuses an owner that is not an account before sending', async () => {
    const removePolicyCall = vi.fn();

    const removing = removePolicy(buildGuardWritePorts({ removePolicy: removePolicyCall }), PAIRS, { ...request, owner: USDC });

    await expect(removing).rejects.toThrow(RequestError);
    expect(removePolicyCall).not.toHaveBeenCalled();
  });
});
