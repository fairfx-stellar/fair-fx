import { healthResponse } from '@fair-fx/api';
import { buildLatestRunRow, buildRunHealth } from '@fair-fx/db/testing';

// The built run started at 08:56:00 UTC.
describe('the stale flag of a response', () => {
  it.each([
    { what: 'a minute', now: '2026-11-26T08:57:00.000Z', stale: false },
    { what: 'exactly 15 minutes', now: '2026-11-26T09:11:00.000Z', stale: false },
    { what: '15 minutes and a second', now: '2026-11-26T09:11:01.000Z', stale: true },
    { what: 'a day', now: '2026-11-27T08:56:00.000Z', stale: true },
  ])('is $stale when the run started $what ago', ({ now, stale }) => {
    const response = healthResponse(buildRunHealth(), new Date(now));

    expect(response).toMatchObject({ run_time: '2026-11-26T08:56:00.000Z', stale });
  });

  it('refuses a reference state core does not name, instead of passing it on', () => {
    const health = buildRunHealth({ run: buildLatestRunRow({ reference_state: 'open' }) });

    expect(() => healthResponse(health, new Date('2026-11-26T08:57:00.000Z'))).toThrow(RangeError);
  });
});
