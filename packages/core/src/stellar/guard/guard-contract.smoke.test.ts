import { fileURLToPath } from 'node:url';
import { ClosedHoursKind, GuardRefusal, Network, readGuardCheck, readGuardFloor, readGuardPolicy } from '@fair-fx/core';
import { loadConfig, readEnv } from '@fair-fx/core/node';
import { sorobanGuardContract } from '@fair-fx/core/stellar';

// Reads the testnet `fx_guard`, so it needs the network: FAIRFX_SMOKE=1 pnpm --filter @fair-fx/core test smoke
const SMOKE = readEnv('FAIRFX_SMOKE') === '1';
const CONFIG_DIR = fileURLToPath(new URL('../../../../../config', import.meta.url));

// The `fairfx-user` identity of `pnpm deploy:testnet-pair`, with the policy for USDC to EURC that the
// `fairfx policy set` command in TDD fx-guard-contract.md §11 sets, and none for EURC to USDC. A new `pnpm deploy:testnet` makes a
// guard with no policy: set it again before this runs. The floor case also needs a feed price under
// 900 s old, the policy's max oracle age.
const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const USDC = 'CBJZBL7D7FRYJYCJVLAULWDOGPOCS6PTULVYDCKI37PF3AIRNO2NSMYP';
const EURC = 'CACVNVUJJ65HMFKJEP7NZUZJTDLIEL5RY4PVTTPJFM4AW3P25GFKSKQ3';
const HUNDRED_UNITS = 1_000_000_000n;

describe.skipIf(!SMOKE)('the testnet fx_guard', () => {
  const guard = async () => {
    const { endpoints } = await loadConfig(CONFIG_DIR, Network.Testnet);
    if (endpoints.fxGuard === undefined) {
      throw new Error('config/networks.json has no testnet fxGuard');
    }

    return sorobanGuardContract(endpoints, endpoints.fxGuard);
  };

  it('reads the policy the owner set for USDC to EURC', async () => {
    const contract = await guard();

    const policy = await readGuardPolicy(contract, { owner: OWNER, assetIn: USDC, assetOut: EURC });

    expect(policy).toMatchObject({
      fiatIn: 'USD',
      fiatOut: 'EUR',
      maxShortfallBps: 50,
      closedHours: { kind: ClosedHoursKind.Limit, maxShortfallBps: 300 },
    });
  });

  it('reads no policy for a direction the owner never set', async () => {
    const contract = await guard();

    const policy = await readGuardPolicy(contract, { owner: OWNER, assetIn: EURC, assetOut: USDC });

    expect(policy).toBeNull();
  });

  it('gives a floor under the FX value of 100 USDC', async () => {
    const contract = await guard();

    const outcome = await readGuardFloor(contract, { owner: OWNER, assetIn: USDC, assetOut: EURC }, HUNDRED_UNITS);

    expect(outcome).toEqual({
      value: {
        refOut: expect.any(BigInt),
        floor: expect.toSatisfy((floor: bigint) => floor > 0n && floor < HUNDRED_UNITS * 2n),
        oracleTime: expect.any(BigInt),
        marketClosed: expect.any(Boolean),
      },
    });
  });

  it('refuses 1 EURC for 100 USDC as below the floor', async () => {
    const contract = await guard();

    const outcome = await readGuardCheck(
      contract,
      { owner: OWNER, assetIn: USDC, assetOut: EURC },
      HUNDRED_UNITS,
      10_000_000n,
    );

    expect(outcome).toEqual({ refusal: GuardRefusal.BelowFloor });
  });
});
