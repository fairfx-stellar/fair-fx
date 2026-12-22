import { GuardRefusal, GuardRefusalError, UnderDestMinError, VenueId } from '@fair-fx/core';
import { AttemptPhase, EndKind, UnsignedCause } from '@fair-fx/dashboard/swap';
import { buildSwapPlan, runOneSwap, SWAP_HASH } from '@fair-fx/dashboard/testing';
import { NotSignedError } from '@fair-fx/dashboard/wallet';
import { buildGuardContract, buildPathQuoter, buildSwapPorts } from '@fair-fx/sdk/testing';

describe('runSwap', () => {
  it('goes from the check to the receipt, and keeps it from the signature on', async () => {
    const { end, kept, phases, sent } = await runOneSwap();

    expect(phases).toEqual([AttemptPhase.Signing, AttemptPhase.Sending, AttemptPhase.Done]);
    expect(end).toMatchObject({ kind: EndKind.Swapped, hash: SWAP_HASH, received: '91.8500000', floor: '91.5784630' });
    expect(kept.map(({ id, result }) => [id, result])).toEqual([['one', 'sent'], ['one', 'swapped']]);
    expect(kept[0]?.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(sent).toHaveLength(1);
  });

  it('goes through the guard on Soroswap', async () => {
    const { end } = await runOneSwap({ plan: buildSwapPlan({ venue: VenueId.Soroswap }) });

    expect(end).toMatchObject({ kind: EndKind.Swapped, received: '91.6784138' });
  });

  it.each([VenueId.Sdex, VenueId.Soroswap])('does not ask to sign another floor than the one shown, on %s', async (venue) => {
    const { end, kept, phases } = await runOneSwap({ plan: buildSwapPlan({ venue, floor: '91.5784631' }) });

    expect(end).toEqual({ kind: EndKind.Unsigned, cause: UnsignedCause.FloorMoved });
    expect(phases).toEqual([AttemptPhase.Done]);
    expect(kept).toEqual([]);
  });

  it('sends nothing when the wallet refuses', async () => {
    const { end, kept, sent } = await runOneSwap({ tools: { signer: () => Promise.reject(new NotSignedError('no')) } });

    expect(end).toEqual({ kind: EndKind.Unsigned, cause: UnsignedCause.Refused });
    expect(kept).toMatchObject([{ id: 'one', result: 'not_signed' }]);
    expect(kept[0]).not.toHaveProperty('hash');
    expect(sent).toEqual([]);
  });

  it('sends nothing after a cancel, though a signature still comes', async () => {
    const { end, sent } = await runOneSwap({ leave: (phase) => phase === AttemptPhase.Signing, tools: { signer: (xdr) => new Promise((resolve) => setTimeout(() => resolve(xdr), 20)) } });
    await new Promise((resolve) => setTimeout(resolve, 60));

    expect(end).toEqual({ kind: EndKind.Unsigned, cause: UnsignedCause.Canceled });
    expect(sent).toEqual([]);
  });

  it('cannot be called back once it is signed', async () => {
    const { end, sent } = await runOneSwap({ leave: (phase) => phase === AttemptPhase.Done });

    expect(end?.kind).toBe(EndKind.Swapped);
    expect(sent).toHaveLength(1);
  });

  it('sends nothing when the time to sign is over', async () => {
    const { end, sent } = await runOneSwap({ seconds: 1, tools: { signer: () => new Promise(() => undefined) } });

    expect(end).toEqual({ kind: EndKind.Unsigned, cause: UnsignedCause.TimedOut });
    expect(sent).toEqual([]);
  });

  it.each([1, 2])('sends nothing when the wallet changed, seen on look %i', async (look) => {
    const looks = { count: 0 };
    const { end, sent } = await runOneSwap({ tools: { isSame: async () => (looks.count += 1) !== look } });

    expect(end).toEqual({ kind: EndKind.Unsigned, cause: UnsignedCause.WalletChanged });
    expect(sent).toEqual([]);
  });

  it('tells a refusal at the floor from the hash it left', async () => {
    const { end, kept } = await runOneSwap({ sending: () => Promise.reject(new UnderDestMinError('too few', { hash: SWAP_HASH, ledger: 7 })) });

    expect(end).toEqual({ kind: EndKind.Refused, refusal: GuardRefusal.BelowFloor, hash: SWAP_HASH });
    expect(kept.at(-1)).toMatchObject({ result: 'below_limit', refusal: 'BelowFloor', hash: SWAP_HASH });
  });

  it('is refused by the guard before anything is signed', async () => {
    const guard = buildGuardContract({ check: () => Promise.reject(new GuardRefusalError(GuardRefusal.MarketClosed)) });
    const { end, kept } = await runOneSwap({ tools: { portsFor: () => buildSwapPorts({ guard }) } });

    expect(end).toEqual({ kind: EndKind.Refused, refusal: GuardRefusal.MarketClosed, hash: null });
    expect(kept).toMatchObject([{ result: 'market_closed' }]);
  });

  it('has an end for a venue without a price', async () => {
    const pathQuoter = buildPathQuoter(async () => ({ status: 'no_route' }) as never);
    const { end } = await runOneSwap({ tools: { portsFor: () => buildSwapPorts({ pathQuoter }) } });

    expect(end).toEqual({ kind: EndKind.NoQuote });
  });

  it('asks the network when the answer is lost, and never sends again', async () => {
    const answers = [null, null, { kind: EndKind.Swapped, hash: SWAP_HASH, received: '91.85', fair: '92', floor: '91', shortfallBps: 20 } as const];
    const { end, phases, sent } = await runOneSwap({ sending: () => Promise.reject(new TypeError('Failed to fetch')), tools: { lookUp: async () => answers.shift() ?? null, rest: async () => true } });

    expect(phases).toContain(AttemptPhase.Asking);
    expect(end?.kind).toBe(EndKind.Swapped);
    expect(sent).toHaveLength(1);
  });

  it('says that nobody knows when nobody does, with the hash', async () => {
    const { end, kept } = await runOneSwap({ sending: () => Promise.reject(new TypeError('Failed to fetch')), tools: { lookUp: () => Promise.reject(new Error('down')) } });

    expect(end).toMatchObject({ kind: EndKind.Unknown, hash: expect.stringMatching(/^[0-9a-f]{64}$/) as string });
    expect(kept.at(-1)?.result).toBe('sent');
  });
});
