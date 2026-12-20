import { Direction, Fiat, ReferenceSource, ReferenceState, ReferenceStatus, VenueId } from '@fair-fx/core';
import { readLatestQuotes, type LatestQuotesQuery } from '@fair-fx/db/reads';
import {
  buildErrorQuoteSample,
  buildFinishedRun,
  buildNoRouteQuoteSample,
  buildPricedQuoteSample,
  buildReferenceSample,
  openMigratedDatabase,
  type TestDatabase,
} from '@fair-fx/db/testing';
import { writeRun } from '@fair-fx/db/writes';

const QUERY: LatestQuotesQuery = {
  pair: 'USDC/EURC',
  direction: Direction.BaseToQuote,
  referenceSource: ReferenceSource.ReflectorFx,
  referenceSymbol: 'EUR',
};

const LATER_SLOT = new Date('2026-11-26T09:00:00.000Z');

describe('readLatestQuotes', () => {
  let testDatabase: TestDatabase;

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
  });

  afterEach(() => testDatabase.database.end());

  it('resolves to null when no run is stored', async () => {
    expect(await readLatestQuotes(testDatabase.database, QUERY)).toBeNull();
  });

  it('reads the run with the latest slot, written first, its reference and its quotes of the pair and direction', async () => {
    const { database } = testDatabase;
    const quotes = [
      buildPricedQuoteSample({ amountIn: 10_000_000_000n }),
      buildPricedQuoteSample({ amountIn: 2_500_000_000n, shortfall: null }),
      buildNoRouteQuoteSample(),
      buildErrorQuoteSample(),
      buildPricedQuoteSample({ pair: 'EURC/USDC' }),
      buildPricedQuoteSample({ direction: Direction.QuoteToBase }),
    ];
    await writeRun(database, buildFinishedRun({ slot: LATER_SLOT, quotes }));
    await writeRun(database, buildFinishedRun({ quotes: [buildPricedQuoteSample({ venue: VenueId.Soroswap })] }));

    const latest = await readLatestQuotes(database, QUERY);

    const priced = { venue: 'sdex', amount_out: '918509809', status: 'ok', cause: null };
    const sdexQuotedAt = new Date('2026-11-26T08:56:01.250Z');
    expect(latest).toEqual({
      run: {
        id: '1',
        slot: LATER_SLOT,
        started_at: new Date('2026-11-26T08:56:00.000Z'),
        finished_at: new Date('2026-11-26T08:56:12.000Z'),
        ledger: '65680158',
        reference_state: 'fresh',
      },
      reference: {
        status: 'ok',
        price: '109531321156430',
        decimals: 14,
        oracle_time: new Date('2026-11-26T08:55:00.000Z'),
        expires_at: new Date('2027-01-27T03:40:16.000Z'),
      },
      quotes: [
        {
          venue: 'aquarius',
          amount_in: '1000000000',
          amount_out: null,
          status: 'error',
          cause: 'timeout',
          shortfall_bps: null,
          quoted_at: new Date('2026-11-26T08:56:11.000Z'),
        },
        { ...priced, amount_in: '2500000000', shortfall_bps: null, quoted_at: sdexQuotedAt },
        { ...priced, amount_in: '10000000000', shortfall_bps: -60, quoted_at: sdexQuotedAt },
        {
          venue: 'soroswap',
          amount_in: '1000000000',
          amount_out: null,
          status: 'no_route',
          cause: 'no_path',
          shortfall_bps: null,
          quoted_at: new Date('2026-11-26T08:56:02.500Z'),
        },
      ],
    });
  });

  it('reads the latest run with no reference and no quotes when it stored none of them', async () => {
    const { database } = testDatabase;
    await writeRun(database, buildFinishedRun());
    await writeRun(
      database,
      buildFinishedRun({
        slot: LATER_SLOT,
        ledger: null,
        referenceState: ReferenceState.Unknown,
        references: [],
        quotes: [buildPricedQuoteSample({ pair: 'EURC/USDC' })],
      }),
    );

    const latest = await readLatestQuotes(database, QUERY);

    expect(latest).toEqual({
      run: expect.objectContaining({ slot: LATER_SLOT, ledger: null, reference_state: 'unknown' }),
      reference: null,
      quotes: [],
    });
  });

  it('reads a reference read that gave no price with its status', async () => {
    const { database } = testDatabase;
    const missing = buildReferenceSample({ reading: { status: ReferenceStatus.Missing, fiat: Fiat.Eur } });
    await writeRun(database, buildFinishedRun({ referenceState: ReferenceState.Unknown, references: [missing] }));

    const latest = await readLatestQuotes(database, QUERY);

    expect(latest?.reference).toEqual({
      status: 'missing',
      price: null,
      decimals: null,
      oracle_time: null,
      expires_at: null,
    });
  });
});
