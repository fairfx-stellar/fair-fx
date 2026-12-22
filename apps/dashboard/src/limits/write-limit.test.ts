import { GuardRefusal, TRANSACTION_TIMEOUT_SECONDS } from '@fair-fx/core';
import { type ActivityEntry, ActivityResult, TransactionResult } from '@fair-fx/dashboard/activity';
import { isUnderWay, type LimitWrite, waitingLabel, WriteFailure, writeLimit, WritePhase, type WritePorts, writeWords } from '@fair-fx/dashboard/limits';
import { NotSignedError } from '@fair-fx/dashboard/wallet';

/** Any envelope will do: 44 bytes of transaction between its type and its count of signatures. */
const XDR = Buffer.alloc(52).toString('base64');
const NETWORK = 'Test SDF Network ; September 2015';

describe('writeLimit', () => {
  const run = async (over: { send?: LimitWrite['send']; holds?: LimitWrite['holds']; ports?: Partial<WritePorts> } = {}) => {
    const phases: WritePhase[] = [];
    const kept: ActivityEntry[] = [];
    let clock = 0;
    const send: LimitWrite['send'] = async (signer) => {
      await signer(XDR, NETWORK);

      return { value: { hash: 'applied', ledger: 1 } };
    };

    const end = await writeLimit(
      { send: over.send ?? send, holds: over.holds ?? (() => Promise.resolve(false)), entry: { kind: 'limit', id: 'a', at: '2026-12-22T03:12:00.000Z', input: 'USDC', output: 'EURC', limitBps: 100 }, done: ActivityResult.LimitSet },
      {
        signer: () => Promise.resolve('signed'),
        givenUp: new Promise(() => undefined),
        tell: ({ phase }) => void phases.push(phase),
        keep: (entry) => void kept.push(entry),
        look: () => Promise.resolve(TransactionResult.Unseen),
        funded: () => Promise.resolve(true),
        now: () => clock,
        wait: (ms) => Promise.resolve(void (clock += ms)),
        ...over.ports,
      },
    );

    return { end, phases, results: kept.map(({ result }) => result), kept };
  };

  const signedThen = (error: Error): LimitWrite['send'] => async (signer) => {
    await signer(XDR, NETWORK);
    throw error;
  };

  it('asks the contract, then the wallet, then the network, and keeps the change from the moment it is signed', async () => {
    const { end, phases, results, kept } = await run();

    expect(phases).toEqual([WritePhase.Checking, WritePhase.Signing, WritePhase.Sending, WritePhase.Done]);
    expect(results).toEqual([ActivityResult.Sent, ActivityResult.LimitSet]);
    expect(kept[0]?.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(end).toEqual({ phase: WritePhase.Done, hash: 'applied' });
  });

  it('keeps a refusal of the contract without a transaction when nothing was signed', async () => {
    const { end, results, kept } = await run({ send: () => Promise.resolve({ refusal: GuardRefusal.NoPolicy }) });

    expect(end).toMatchObject({ phase: WritePhase.Refused, refusal: GuardRefusal.NoPolicy });
    expect(results).toEqual([ActivityResult.Refused]);
    expect(kept[0]?.hash).toBeUndefined();
  });

  it('sends nothing when the wallet refuses, or when the person stops waiting for it', async () => {
    const refused = await run({ ports: { signer: () => Promise.reject(new NotSignedError('no')) } });
    let giveUp: () => void = () => undefined;
    const givenUp = await run({
      ports: {
        signer: () => new Promise(() => void setTimeout(giveUp)),
        givenUp: new Promise((_, reject) => (giveUp = () => reject(new NotSignedError('left')))),
      },
    });

    for (const { end, results } of [refused, givenUp]) {
      expect(end.phase).toBe(WritePhase.NotSigned);
      expect(results).toEqual([ActivityResult.NotSigned]);
    }
  });

  it('says that an account without XLM cannot pay the fee', async () => {
    const { end } = await run({ send: () => Promise.reject(new Error('Account not found')), ports: { funded: () => Promise.resolve(false) } });

    expect(end).toEqual({ phase: WritePhase.Failed, failure: WriteFailure.Unfunded });
  });

  it('keeps the transaction the network applied and undid', async () => {
    const { end, results } = await run({ send: signedThen(Object.assign(new Error('failed'), { sent: { hash: 'x', ledger: 1 } })) });

    expect(end).toMatchObject({ phase: WritePhase.Failed, hash: expect.any(String) });
    expect(results).toEqual([ActivityResult.Sent, ActivityResult.Failed]);
  });

  describe('when the network does not say what became of it', () => {
    const send = signedThen(new Error('fetch failed'));

    it('looks the transaction up until it shows', async () => {
      const answers = [TransactionResult.Unseen, TransactionResult.Applied];
      const { end, phases } = await run({ send, ports: { look: () => Promise.resolve(answers.shift() ?? TransactionResult.Unseen) } });

      expect(phases.slice(-2)).toEqual([WritePhase.Unsure, WritePhase.Done]);
      expect(end.hash).toMatch(/^[0-9a-f]{64}$/);
    });

    it('waits until it cannot be applied any more, then asks the contract for the limit', async () => {
      let clock = 0;
      const time = { now: () => clock, wait: (ms: number) => Promise.resolve(void (clock += ms)) };
      const lost = await run({ send, ports: time });

      expect(clock).toBeGreaterThan(TRANSACTION_TIMEOUT_SECONDS * 1000);
      expect(lost.end).toMatchObject({ phase: WritePhase.Failed });
      expect(lost.end.hash).toBeUndefined();
      expect((await run({ send, holds: () => Promise.resolve(true) })).end.phase).toBe(WritePhase.Done);
    });

    it('says that it was signed too late', async () => {
      let clock = 0;
      const pass = (ms: number) => Promise.resolve(void (clock += ms));
      const { end } = await run({ send, ports: { now: () => clock, wait: pass, signer: () => pass((TRANSACTION_TIMEOUT_SECONDS + 1) * 1000).then(() => 'signed') } });

      expect(end.failure).toBe(WriteFailure.Late);
    });

    it('leaves it as sent when nobody answers', async () => {
      const { end, results } = await run({ send, ports: { look: () => Promise.reject(new Error('offline')) } });

      expect(end.phase).toBe(WritePhase.Unknown);
      expect(results.at(-1)).toBe(ActivityResult.Sent);
    });
  });
});

describe('the words of a change', () => {
  it('names the wallet that is asked', () => {
    expect(writeWords({ phase: WritePhase.Signing }, 'xBull')?.title).toBe('Sign it in xBull');
    expect(waitingLabel({ phase: WritePhase.Signing }, 'xBull')).toBe('Waiting for xBull');
  });

  it('says first that the limit is as it was, in every end that changed nothing', () => {
    for (const phase of [WritePhase.NotSigned, WritePhase.Refused, WritePhase.Failed]) {
      expect(writeWords({ phase }, 'Varial')?.title).toBe('Your limit is as it was');
      expect(isUnderWay({ phase })).toBe(false);
      expect(waitingLabel({ phase }, 'Varial')).toBeNull();
    }
  });

  it('takes no second change while one is under way', () => {
    expect([WritePhase.Checking, WritePhase.Signing, WritePhase.Sending, WritePhase.Unsure].every((phase) => isUnderWay({ phase }))).toBe(true);
  });
});
