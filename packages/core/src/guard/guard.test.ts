import {
  activeLimitBps,
  ClosedHoursKind,
  GuardRefusal,
  GuardResponseError,
  readGuardCheck,
  readGuardFloor,
  readGuardPolicy,
  type GuardPolicy,
} from '@fair-fx/core';
import { buildGuardContract, GUARD_POLICY_ANSWER } from '@fair-fx/core/testing';

const KEY = {
  owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
  assetIn: 'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP',
  assetOut: 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3',
};
const WEEKEND = { start: 424_800, end: 597_600 };

describe('readGuardPolicy', () => {
  it('reads the stored policy with camelCase fields', async () => {
    const contract = buildGuardContract();

    const policy = await readGuardPolicy(contract, KEY);

    expect(policy).toEqual({
      fiatIn: 'USD',
      fiatOut: 'EUR',
      decimalsIn: 7,
      decimalsOut: 7,
      maxShortfallBps: 50,
      maxOracleAge: 900n,
      closedHours: { kind: ClosedHoursKind.Limit, window: WEEKEND, maxShortfallBps: 300 },
      maxAmountIn: 10_000_000_000n,
      venues: ['CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD'],
    });
  });

  it.each([
    { answer: ['None'], closedHours: { kind: ClosedHoursKind.None } },
    { answer: ['Refuse', WEEKEND], closedHours: { kind: ClosedHoursKind.Refuse, window: WEEKEND } },
  ])('reads closed hours $answer.0', async ({ answer, closedHours }) => {
    const contract = buildGuardContract({
      getPolicy: () => Promise.resolve({ ...GUARD_POLICY_ANSWER, closed_hours: answer }),
    });

    const policy = await readGuardPolicy(contract, KEY);

    expect(policy?.closedHours).toEqual(closedHours);
  });

  it('returns null for a direction with no policy', async () => {
    const contract = buildGuardContract({ getPolicy: () => Promise.resolve(null) });

    const policy = await readGuardPolicy(contract, KEY);

    expect(policy).toBeNull();
  });

  it('throws GuardResponseError when the answer is not a policy', async () => {
    const contract = buildGuardContract({ getPolicy: () => Promise.resolve({ owner: KEY.owner }) });

    const reading = readGuardPolicy(contract, KEY);

    await expect(reading).rejects.toThrow(GuardResponseError);
  });
});

describe('readGuardFloor and readGuardCheck', () => {
  it('returns the evaluation with camelCase fields', async () => {
    const contract = buildGuardContract();

    const outcome = await readGuardFloor(contract, KEY, 1_000_000_000n);

    expect(outcome).toEqual({
      value: { refOut: 920_386_562n, floor: 915_784_630n, oracleTime: 1_796_715_000n, marketClosed: false },
    });
  });

  it('returns the refusal the contract error carries', async () => {
    const check = () => Promise.reject(new Error('HostError: Error(Contract, #8)\nEvent log (newest first): ...'));
    const contract = buildGuardContract({ check });

    const outcome = await readGuardCheck(contract, KEY, 1_000_000_000n, 900_000_000n);

    expect(outcome).toEqual({ refusal: GuardRefusal.BelowFloor });
  });

  it.each([
    { reason: 'a failure that is not a contract error', message: 'fetch failed' },
    { reason: 'a contract error code fx_guard does not have', message: 'HostError: Error(Contract, #99)' },
  ])('throws $reason', async ({ message }) => {
    const contract = buildGuardContract({ floor: () => Promise.reject(new Error(message)) });

    const outcome = readGuardFloor(contract, KEY, 1_000_000_000n);

    await expect(outcome).rejects.toThrow(message);
  });
});

describe('activeLimitBps', () => {
  const policy = (closedHours: GuardPolicy['closedHours']): GuardPolicy => ({
    fiatIn: 'USD',
    fiatOut: 'EUR',
    decimalsIn: 7,
    decimalsOut: 7,
    maxShortfallBps: 50,
    maxOracleAge: 900n,
    closedHours,
    maxAmountIn: 10_000_000_000n,
    venues: [],
  });

  const closedLimit = { kind: ClosedHoursKind.Limit, window: WEEKEND, maxShortfallBps: 300 } as const;
  const noClosedHours = { kind: ClosedHoursKind.None } as const;

  it.each([
    { when: 'the market is open', marketClosed: false, closedHours: closedLimit, limit: 50 },
    { when: 'the market is closed under a closed limit', marketClosed: true, closedHours: closedLimit, limit: 300 },
    { when: 'the market is closed without closed hours', marketClosed: true, closedHours: noClosedHours, limit: 50 },
  ])('is $limit bps when $when', ({ marketClosed, closedHours, limit }) => {
    const bps = activeLimitBps(policy(closedHours), marketClosed);

    expect(bps).toBe(limit);
  });
});
