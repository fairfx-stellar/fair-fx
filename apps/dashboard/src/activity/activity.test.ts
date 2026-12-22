import { ActivityResult, MOST_KEPT, parseActivity, withEntry, type SwapActivity } from '@fair-fx/dashboard/activity';

describe('activity', () => {
  const swap = (id: string, over: Partial<SwapActivity> = {}): SwapActivity => ({
    kind: 'swap', id, at: '2026-12-22T03:53:00.000Z', input: 'USDC', output: 'EURC', venue: 'sdex', paid: '1000', result: ActivityResult.Sent, ...over,
  });

  it('reads back what was kept', () => {
    expect(parseActivity(JSON.stringify([swap('a')]))).toEqual([swap('a')]);
  });

  it.each([null, '', 'no json', '{}', '[{"kind":"swap"}]'])('is empty for %j', (kept) => {
    expect(parseActivity(kept)).toEqual([]);
  });

  it('puts a new entry first and drops the oldest over the most it keeps', () => {
    const full = Array.from({ length: MOST_KEPT }, (_, at) => swap(`${at}`));

    const list = withEntry(full, swap('new'));

    expect(list).toHaveLength(MOST_KEPT);
    expect(list[0]?.id).toBe('new');
  });

  it('replaces an entry with the same id where it stands', () => {
    const landed = swap('b', { result: ActivityResult.Swapped, received: '936.41' });

    expect(withEntry([swap('a'), swap('b')], landed)).toEqual([swap('a'), landed]);
  });
});
