import { Direction, ReferenceState, VenueId } from '@fair-fx/core';
import { readHistory, type HistoryQuery } from '@fair-fx/db/reads';
import {
  buildFinishedRun,
  buildNoRouteQuoteSample,
  buildPricedQuoteSample,
  openMigratedDatabase,
  type TestDatabase,
} from '@fair-fx/db/testing';
import { writeRun } from '@fair-fx/db/writes';

const QUERY: HistoryQuery = {
  pair: 'USDC/EURC',
  direction: Direction.BaseToQuote,
  venue: VenueId.Sdex,
  amountIn: 1_000_000_000n,
  from: new Date('2026-11-26T08:55:00.000Z'),
  to: new Date('2026-11-26T09:10:00.000Z'),
};

describe('readHistory', () => {
  let testDatabase: TestDatabase;

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
  });

  afterEach(() => testDatabase.database.end());

  it('resolves to no rows when no run is stored', async () => {
    expect(await readHistory(testDatabase.database, QUERY)).toEqual([]);
  });

  it('reads the quote of the venue and size from each run in [from, to), in slot order, whatever its status', async () => {
    const { database } = testDatabase;
    const noRoute = buildNoRouteQuoteSample({ venue: VenueId.Sdex });
    await writeRun(
      database,
      buildFinishedRun({
        slot: new Date('2026-11-26T09:05:00.000Z'),
        startedAt: new Date('2026-11-26T09:06:00.000Z'),
        referenceState: ReferenceState.Closed,
        quotes: [noRoute],
      }),
    );
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T09:10:00.000Z') }));
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T08:50:00.000Z') }));
    await writeRun(database, buildFinishedRun());

    const history = await readHistory(database, QUERY);

    expect(history).toEqual([
      {
        slot: new Date('2026-11-26T08:55:00.000Z'),
        started_at: new Date('2026-11-26T08:56:00.000Z'),
        reference_state: 'fresh',
        status: 'ok',
        cause: null,
        amount_out: '918509809',
        shortfall_bps: -60,
      },
      {
        slot: new Date('2026-11-26T09:05:00.000Z'),
        started_at: new Date('2026-11-26T09:06:00.000Z'),
        reference_state: 'closed',
        status: 'no_route',
        cause: 'no_path',
        amount_out: null,
        shortfall_bps: null,
      },
    ]);
  });

  it('leaves out a run that has no quote of the pair, direction, venue and size asked for', async () => {
    const { database } = testDatabase;
    const others = [
      buildPricedQuoteSample({ pair: 'EURC/USDC' }),
      buildPricedQuoteSample({ direction: Direction.QuoteToBase }),
      buildPricedQuoteSample({ venue: VenueId.Soroswap }),
      buildPricedQuoteSample({ amountIn: 2_500_000_000n }),
    ];
    await writeRun(database, buildFinishedRun({ quotes: others }));
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T09:00:00.000Z') }));

    const history = await readHistory(database, QUERY);

    expect(history).toEqual([expect.objectContaining({ slot: new Date('2026-11-26T09:00:00.000Z') })]);
  });
});
