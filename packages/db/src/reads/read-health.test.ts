import { Direction, ReferenceState, VenueId } from '@fair-fx/core';
import { readHealth } from '@fair-fx/db/reads';
import {
  buildErrorQuoteSample,
  buildFinishedRun,
  buildNoRouteQuoteSample,
  buildPricedQuoteSample,
  openMigratedDatabase,
  type TestDatabase,
} from '@fair-fx/db/testing';
import { writeRun } from '@fair-fx/db/writes';

const LATER_SLOT = new Date('2026-11-26T09:00:00.000Z');

describe('readHealth', () => {
  let testDatabase: TestDatabase;

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
  });

  afterEach(() => testDatabase.database.end());

  it('resolves to null when no run is stored', async () => {
    expect(await readHealth(testDatabase.database)).toBeNull();
  });

  it('counts the quotes of the run with the latest slot, written first, by venue and status over every pair', async () => {
    const { database } = testDatabase;
    const quotes = [
      buildPricedQuoteSample(),
      buildPricedQuoteSample({ direction: Direction.QuoteToBase }),
      buildPricedQuoteSample({ pair: 'EURC/USDC' }),
      buildNoRouteQuoteSample(),
      buildPricedQuoteSample({ venue: VenueId.Soroswap, amountIn: 2_500_000_000n }),
      buildErrorQuoteSample(),
    ];
    await writeRun(database, buildFinishedRun({ slot: LATER_SLOT, quotes }));
    await writeRun(database, buildFinishedRun({ quotes: [buildErrorQuoteSample(), buildNoRouteQuoteSample()] }));

    const health = await readHealth(database);

    expect(health).toEqual({
      run: {
        id: '1',
        slot: LATER_SLOT,
        started_at: new Date('2026-11-26T08:56:00.000Z'),
        finished_at: new Date('2026-11-26T08:56:12.000Z'),
        ledger: '65680158',
        reference_state: 'fresh',
      },
      venues: [
        { venue: 'aquarius', status: 'error', quotes: 1 },
        { venue: 'sdex', status: 'ok', quotes: 3 },
        { venue: 'soroswap', status: 'no_route', quotes: 1 },
        { venue: 'soroswap', status: 'ok', quotes: 1 },
      ],
    });
  });

  it('reads the latest run with no venue when it stored no quote', async () => {
    const { database } = testDatabase;
    await writeRun(database, buildFinishedRun());
    await writeRun(
      database,
      buildFinishedRun({ slot: LATER_SLOT, referenceState: ReferenceState.Unknown, references: [], quotes: [] }),
    );

    const health = await readHealth(database);

    expect(health).toEqual({
      run: expect.objectContaining({ slot: LATER_SLOT, reference_state: 'unknown' }),
      venues: [],
    });
  });
});
