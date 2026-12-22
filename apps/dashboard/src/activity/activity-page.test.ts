import {
  ActivityFilter, type ActivityEntry, ActivityResult, byDay, gapOf, isShown, type LimitActivity, limitWords, lineWords, LOST_AFTER_MS, noTransactionWords,
  receivedIn, resultLook, settledEntry, type SwapActivity, swapSides, TransactionResult, whenWords,
} from '@fair-fx/dashboard/activity';

const NOW = Date.parse('2026-12-22T04:00:00Z');

describe('the activity page', () => {
  const swap = (over: Partial<SwapActivity> = {}): SwapActivity => ({
    kind: 'swap', id: 'a', at: '2026-12-22T03:53:00.000Z', input: 'USDC', output: 'EURC', venue: 'sdex', paid: '1000', result: ActivityResult.Swapped, hash: 'f'.repeat(64), ...over,
  });
  const limit = (over: Partial<LimitActivity> = {}): LimitActivity => ({
    kind: 'limit', id: 'b', at: '2026-12-22T03:12:00.000Z', input: 'USDC', output: 'EURC', result: ActivityResult.LimitSet, limitBps: 100, ...over,
  });

  describe('in words', () => {
    it('says a swap with what was paid and what came back', () => {
      const done = swap({ received: '2336.1', shortfallBps: -13 });

      expect(swapSides(done)).toEqual(['1,000 USDC', '2,336.10 EURC']);
      expect(lineWords(done)).toBe('1,000 USDC to 2,336.10 EURC');
      expect(gapOf(done)).toBe('0.13% more');
      expect(whenWords(done)).toBe('22 Dec, 03:53');
    });

    it('says a swap that did not happen, and leaves out what was not measured', () => {
      const stopped = swap({ result: ActivityResult.MarketClosed, hash: undefined });

      expect(lineWords(stopped)).toBe('1,000 USDC, not swapped');
      expect(gapOf(stopped)).toBeNull();
      expect(noTransactionWords(stopped)).toBe('Not sent');
    });

    it.each([
      { entry: limit(), words: 'Limit for USDC to EURC set to 1%' },
      { entry: limit({ result: ActivityResult.LimitRemoved, limitBps: undefined }), words: 'Limit for USDC to EURC removed' },
      { entry: limit({ result: ActivityResult.NotSigned }), words: 'Limit for USDC to EURC not set to 1%' },
      { entry: limit({ result: ActivityResult.Refused, limitBps: undefined }), words: 'Limit for USDC to EURC not removed' },
      { entry: limit({ result: ActivityResult.Sent }), words: 'Limit for USDC to EURC to be set to 1%' },
    ])('says "$words"', ({ entry, words }) => {
      expect(limitWords(entry)).toBe(words);
    });

    it('puts the direction first on a phone', () => {
      expect(lineWords(limit())).toBe('USDC to EURC limit set to 1%');
      expect(lineWords(limit({ result: ActivityResult.NotSigned, limitBps: undefined }))).toBe('USDC to EURC limit not removed');
    });

    it('says why the guard refused, where that has words of its own', () => {
      expect(resultLook(swap({ result: ActivityResult.Refused, refusal: 'OracleStale' })).words).toBe('FX rate too old');
      expect(resultLook(swap({ result: ActivityResult.Refused, refusal: 'NewRefusal' })).words).toBe('Refused');
      expect(resultLook(swap({ result: ActivityResult.BelowLimit }))).toMatchObject({ words: 'Below your limit', tone: 'bad' });
    });
  });

  it('groups by the day in UTC, newest first', () => {
    const at = (time: string) => limit({ id: time, at: time });
    const days = byDay([at('2026-12-20T14:20:00.000Z'), at('2026-12-22T00:00:00.000Z'), at('2026-12-21T23:59:59.000Z'), at('2025-12-20T10:00:00.000Z'), at('2026-12-22T03:00:00.000Z')], NOW);

    expect(days.map(({ day }) => day)).toEqual(['Today', 'Yesterday', '20 December', '20 December 2025']);
    expect(days[0]?.entries.map(({ id }) => id)).toEqual(['2026-12-22T03:00:00.000Z', '2026-12-22T00:00:00.000Z']);
  });

  it('filters swaps that went through, swaps that did not, and limits', () => {
    const entries: ActivityEntry[] = [swap(), swap({ result: ActivityResult.BelowLimit }), swap({ result: ActivityResult.NotSigned }), swap({ result: ActivityResult.Sent }), limit(), limit({ result: ActivityResult.NotSigned })];
    const shown = (filter: ActivityFilter) => entries.map((entry, at) => (isShown(entry, filter) ? at : -1)).filter((at) => at !== -1);

    expect(shown(ActivityFilter.All)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(shown(ActivityFilter.Swapped)).toEqual([0]);
    expect(shown(ActivityFilter.Stopped)).toEqual([1, 2]);
    expect(shown(ActivityFilter.Limits)).toEqual([4, 5]);
  });

  describe('an entry that was left as sent', () => {
    const sent = swap({ result: ActivityResult.Sent });

    it('becomes what the network says of its transaction', () => {
      expect(settledEntry(sent, TransactionResult.Applied, NOW, '936.41')).toEqual({ ...sent, result: ActivityResult.Swapped, received: '936.41' });
      expect(settledEntry(sent, TransactionResult.Failed, NOW)).toEqual({ ...sent, result: ActivityResult.Failed });
      expect(settledEntry(limit({ result: ActivityResult.Sent }), TransactionResult.Applied, NOW)?.result).toBe(ActivityResult.LimitSet);
      expect(settledEntry(limit({ result: ActivityResult.Sent, limitBps: undefined }), TransactionResult.Applied, NOW)?.result).toBe(ActivityResult.LimitRemoved);
    });

    it('stays while the transaction can still show up, and failed after that', () => {
      const at = Date.parse(sent.at);

      expect(settledEntry(sent, TransactionResult.Unseen, at + LOST_AFTER_MS)).toBeNull();
      expect(settledEntry(sent, TransactionResult.Unseen, at + LOST_AFTER_MS + 1)).toMatchObject({ result: ActivityResult.Failed, hash: undefined });
    });

    it('reads what a swap paid from what the transaction did', () => {
      const effect = (type: string, account: string, code: string, amount: string) => ({ type, account, asset_code: code, amount });
      const paid = effect('account_credited', 'GME', 'EURC', '93.0387076');
      const answer = (...records: object[]) => ({ _embedded: { records } });

      expect(receivedIn(answer(effect('account_debited', 'GME', 'USDC', '100'), effect('account_credited', 'GPOOL', 'EURC', '1'), paid), 'GME', 'EURC')).toBe('93.0387076');
      expect(receivedIn(answer(paid, paid), 'GME', 'EURC')).toBeNull();
      expect(receivedIn(null, 'GME', 'EURC')).toBeNull();
    });
  });
});
