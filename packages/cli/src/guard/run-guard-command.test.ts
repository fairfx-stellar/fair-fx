import { GuardCommand, runGuardCommand } from '@fair-fx/cli';
import { ClosedHoursKind, Direction, GuardRefusal, GuardRefusalError, Network } from '@fair-fx/sdk';
import { buildGuardContract, buildGuardPorts, buildGuardWritePorts, buildPair } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const ARGS = { owner: OWNER, pair: 'USDC/EURC', direction: Direction.BaseToQuote, network: Network.Testnet };
const SUBJECT = `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}`;

describe('runGuardCommand', () => {
  const portsReading = (guard = buildGuardContract()) => ({
    read: () => buildGuardPorts({ guard }),
    write: () => {
      throw new Error('a read asked for the key');
    },
    swap: () => {
      throw new Error('a read asked for the key');
    },
  });

  it('prints each setting of the policy', async () => {
    const result = await runGuardCommand(portsReading(), PAIRS, { ...ARGS, command: GuardCommand.PolicyShow });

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
    const result = await runGuardCommand(portsReading(), PAIRS, { ...ARGS, command: GuardCommand.Floor, amount: '100' });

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

    const result = await runGuardCommand(portsReading(), PAIRS, args);

    expect(result.lines.at(-1)).toBe(
      'ALLOWED, shortfall 26 bps, limit 50 bps, floor 91.5784630 EURC, market open',
    );
    expect(result.refused).toBe(false);
  });

  it('prints REFUSED with the reason and the shortfall for an output below the floor', async () => {
    const guard = buildGuardContract({ check: () => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor)) });
    const args = { ...ARGS, command: GuardCommand.Check, amount: '100', amountOut: '90' } as const;

    const result = await runGuardCommand(portsReading(guard), PAIRS, args);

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

    const result = await runGuardCommand(portsReading(guard), PAIRS, { ...ARGS, command: GuardCommand.Floor, amount: '100' });

    expect(result).toEqual({ lines: [SUBJECT, 'Amount in: 100.0000000 USDC', 'REFUSED: NoPolicy'], refused: true });
  });

  describe('policy set', () => {
    const args = {
      ...ARGS,
      command: GuardCommand.PolicySet,
      owner: undefined,
      maxShortfallBps: 50,
      maxAmount: '1000',
      maxOracleAge: undefined,
      closed: ClosedHoursKind.Limit,
      closedLimitBps: 300,
      venues: ['CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD'],
    } as const;
    const portsSigning = (setPolicy = () => Promise.resolve({ hash: 'a'.repeat(64), ledger: 1_234_567 })) => ({
      read: () => buildGuardPorts(),
      write: () => ({ account: OWNER, ports: buildGuardWritePorts({ setPolicy }) }),
      swap: () => {
        throw new Error('policy set asked for the swap ports');
      },
    });

    it('sets the policy for the account of the key, in the default closed window, and prints it', async () => {
      const result = await runGuardCommand(portsSigning(), PAIRS, args);

      expect(result).toEqual({
        lines: [
          SUBJECT,
          'Priced as: USD to EUR',
          'Max shortfall: 50 bps',
          'Closed hours: Fri 21:00 to Sun 22:00 UTC, limit 300 bps',
          'Max oracle age: 900 s',
          'Max amount in: 1000.0000000 USDC',
          'Venues: CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
          `SET in ledger 1234567, transaction ${'a'.repeat(64)}`,
        ],
        refused: false,
      });
    });

    it('prints REFUSED when the guard does not accept the policy', async () => {
      const ports = portsSigning(() => Promise.reject(new GuardRefusalError(GuardRefusal.InvalidPolicy)));

      const result = await runGuardCommand(ports, PAIRS, args);

      expect(result.lines.at(-1)).toBe('REFUSED: InvalidPolicy, nothing was signed or sent');
      expect(result.refused).toBe(true);
    });

    it('refuses an --owner that is not the account of the key', async () => {
      const other = 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR';

      const running = runGuardCommand(portsSigning(), PAIRS, { ...args, owner: other });

      await expect(running).rejects.toThrow(`FAIRFX_SECRET_KEY is the key of ${OWNER}, not of --owner ${other}`);
    });
  });
});
