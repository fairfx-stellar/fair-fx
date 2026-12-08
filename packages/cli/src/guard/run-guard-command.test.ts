import { GuardCommand, runGuardCommand } from '@fair-fx/cli';
import { Direction, Network } from '@fair-fx/sdk';
import { buildGuardContract, buildGuardPorts, buildPair } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const ARGS = { owner: OWNER, pair: 'USDC/EURC', direction: Direction.BaseToQuote, network: Network.Testnet };
const SUBJECT = `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}`;

describe('runGuardCommand', () => {
  it('prints each setting of the policy', async () => {
    const result = await runGuardCommand(buildGuardPorts(), PAIRS, { ...ARGS, command: GuardCommand.PolicyShow });

    expect(result).toEqual({
      lines: [
        SUBJECT,
        'Priced as: USD to EUR',
        'Max shortfall: 50 bps',
        'Closed hours: Fri 22:00 to Sun 22:00 UTC, limit 300 bps',
        'Max oracle age: 900 s',
        'Max amount in: 1000.0000000 USDC',
        'Venues: CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
      ],
      refused: false,
    });
  });

  it('prints the floor and its worth at the FX rate', async () => {
    const result = await runGuardCommand(buildGuardPorts(), PAIRS, { ...ARGS, command: GuardCommand.Floor, amount: '100' });

    expect(result).toEqual({
      lines: [
        SUBJECT,
        'Amount in: 100.0000000 USDC',
        'At the FX rate: 92.0386562 EURC, prices from 2026-12-08T07:30:00.000Z',
        'Floor: 91.5784630 EURC, limit 50 bps, market open',
      ],
      refused: false,
    });
  });

  it('prints ALLOWED with the shortfall for an output above the floor', async () => {
    const args = { ...ARGS, command: GuardCommand.Check, amount: '100', amountOut: '91.8' } as const;

    const result = await runGuardCommand(buildGuardPorts(), PAIRS, args);

    expect(result.lines.at(-1)).toBe(
      'ALLOWED, shortfall 26 bps, limit 50 bps, floor 91.5784630 EURC, market open',
    );
    expect(result.refused).toBe(false);
  });

  it('prints REFUSED with the reason and the shortfall for an output below the floor', async () => {
    const guard = buildGuardContract({ check: () => Promise.reject(new Error('HostError: Error(Contract, #8)')) });
    const args = { ...ARGS, command: GuardCommand.Check, amount: '100', amountOut: '90' } as const;

    const result = await runGuardCommand(buildGuardPorts({ guard }), PAIRS, args);

    expect(result).toEqual({
      lines: [
        SUBJECT,
        'Swap: 100.0000000 USDC for 90.0000000 EURC',
        'REFUSED: BelowFloor, shortfall 222 bps, limit 50 bps, floor 91.5784630 EURC, market open',
      ],
      refused: true,
    });
  });

  it('prints that there is no policy, and a floor asked for is refused', async () => {
    const guard = buildGuardContract({ getPolicy: () => Promise.resolve(null) });

    const result = await runGuardCommand(buildGuardPorts({ guard }), PAIRS, { ...ARGS, command: GuardCommand.Floor, amount: '100' });

    expect(result).toEqual({ lines: [SUBJECT, 'Amount in: 100.0000000 USDC', 'REFUSED: NoPolicy'], refused: true });
  });
});
