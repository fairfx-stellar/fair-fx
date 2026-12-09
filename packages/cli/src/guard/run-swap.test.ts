import { GuardCommand, runGuardCommand } from '@fair-fx/cli';
import { Direction, GuardRefusal, GuardRefusalError, Network, UnderDestMinError, VenueId } from '@fair-fx/sdk';
import { buildGuardPorts, buildGuardSwapper, buildPair, buildPathPayer, buildSwapPorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR';
const USER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const ARGS = {
  command: GuardCommand.Swap,
  owner: OWNER,
  pair: 'USDC/EURC',
  direction: Direction.BaseToQuote,
  network: Network.Testnet,
  amount: '100',
  venue: VenueId.Soroswap,
} as const;
const HEAD = [
  `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}`,
  `Swap: 100.0000000 USDC to EURC through soroswap, signed by ${USER}`,
];

describe('runGuardCommand swap', () => {
  const portsSwapping = (swapper = buildGuardSwapper()) => ({
    read: () => buildGuardPorts(),
    write: () => {
      throw new Error('swap asked for the policy writer');
    },
    swap: () => ({ account: USER, ports: buildSwapPorts({}, swapper) }),
  });

  it('prints what arrived against the floor and the transaction', async () => {
    const result = await runGuardCommand(portsSwapping(), PAIRS, ARGS);

    expect(result).toEqual({
      lines: [
        ...HEAD,
        'ALLOWED: spent 100.0000000 USDC, received 91.6784138 EURC, shortfall 40 bps, limit 50 bps, floor 91.5785065 EURC, market open',
        `SENT in ledger 1234567, transaction ${'a'.repeat(64)}`,
      ],
      refused: false,
    });
  });

  it('prints REFUSED and that nothing was sent for a refusal in simulation', async () => {
    const swapper = buildGuardSwapper(() => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor)));

    const result = await runGuardCommand(portsSwapping(swapper), PAIRS, ARGS);

    expect(result).toEqual({ lines: [...HEAD, 'REFUSED: BelowFloor, nothing was signed or sent'], refused: true });
  });

  it('prints REFUSED with the transaction and its fee for a refusal the network applied', async () => {
    const sent = { hash: 'b'.repeat(64), ledger: 1_234_568 };
    const swapper = buildGuardSwapper(() => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor, { sent })));

    const result = await runGuardCommand(portsSwapping(swapper), PAIRS, ARGS);

    expect(result.lines.at(-1)).toBe(
      `REFUSED: BelowFloor in ledger 1234568, transaction ${'b'.repeat(64)}: the fee was paid, nothing else changed`,
    );
    expect(result.refused).toBe(true);
  });

  it('says the network failed a Mode B payment at destMin, with the transaction and its fee', async () => {
    const sent = { hash: 'd'.repeat(64), ledger: 1_234_570 };
    const pathPayer = buildPathPayer(() => Promise.reject(new UnderDestMinError('failed at destMin', sent)));
    const ports = { ...portsSwapping(), swap: () => ({ account: USER, ports: buildSwapPorts({ pathPayer }) }) };

    const result = await runGuardCommand(ports, PAIRS, { ...ARGS, venue: VenueId.Sdex });

    expect(result).toEqual({
      lines: [
        HEAD[0],
        `Swap: 100.0000000 USDC to EURC through sdex, signed by ${USER}`,
        `REFUSED: BelowFloor in ledger 1234570, transaction ${'d'.repeat(64)}: the fee was paid, nothing else changed`,
        'The network failed the path payment at its destMin, set to the floor: the guard takes no part in the payment',
      ],
      refused: true,
    });
  });
});
