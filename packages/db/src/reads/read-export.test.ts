import { ReferenceSource, ReferenceState } from '@fair-fx/core';
import { readExport, type ExportQuery } from '@fair-fx/db/reads';
import {
  allPages,
  buildFinishedRun,
  buildNoRouteQuoteSample,
  buildPricedQuoteSample,
  openMigratedDatabase,
  type TestDatabase,
} from '@fair-fx/db/testing';
import { writeRun } from '@fair-fx/db/writes';

const QUERY: ExportQuery = {
  pair: 'USDC/EURC',
  referenceSource: ReferenceSource.ReflectorFx,
  referenceSymbol: 'EUR',
  from: new Date('2026-11-26T08:55:00.000Z'),
  to: new Date('2026-11-26T09:05:00.000Z'),
};

describe('readExport', () => {
  let testDatabase: TestDatabase;

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
  });

  afterEach(() => testDatabase.database.end());

  it('reads the quotes of the pair from runs in [from, to), each with its run and its reference read', async () => {
    const { database } = testDatabase;
    const otherPair = buildPricedQuoteSample({ pair: 'EURC/USDC' });
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T08:50:00.000Z') }));
    await writeRun(database, buildFinishedRun({ quotes: [buildPricedQuoteSample(), otherPair] }));
    await writeRun(
      database,
      buildFinishedRun({
        slot: new Date('2026-11-26T09:00:00.000Z'),
        referenceState: ReferenceState.Unknown,
        references: [],
        quotes: [buildNoRouteQuoteSample()],
      }),
    );
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T09:05:00.000Z') }));

    const pages = await allPages(readExport(database, QUERY));

    const run = { started_at: new Date('2026-11-26T08:56:00.000Z'), ledger: '65680158' };
    const quote = { pair: 'USDC/EURC', direction: 'base_to_quote', amount_in: '1000000000' };
    expect(pages).toEqual([
      [
        {
          slot: new Date('2026-11-26T08:55:00.000Z'),
          ...run,
          reference_state: 'fresh',
          ...quote,
          venue: 'sdex',
          amount_out: '918509809',
          status: 'ok',
          cause: null,
          reason: null,
          shortfall_bps: -60,
          quoted_at: new Date('2026-11-26T08:56:01.250Z'),
          reference_symbol: 'EUR',
          reference_status: 'ok',
          reference_price: '109531321156430',
          reference_decimals: 14,
          reference_oracle_time: new Date('2026-11-26T08:55:00.000Z'),
          reference_expires_at: new Date('2027-01-27T03:40:16.000Z'),
        },
        {
          slot: new Date('2026-11-26T09:00:00.000Z'),
          ...run,
          reference_state: 'unknown',
          ...quote,
          venue: 'soroswap',
          amount_out: null,
          status: 'no_route',
          cause: 'no_path',
          reason: null,
          shortfall_bps: null,
          quoted_at: new Date('2026-11-26T08:56:02.500Z'),
          reference_symbol: null,
          reference_status: null,
          reference_price: null,
          reference_decimals: null,
          reference_oracle_time: null,
          reference_expires_at: null,
        },
      ],
    ]);
  });

  it('reads one page per run that has a quote of the pair, in slot order, past a run without one', async () => {
    const { database } = testDatabase;
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T09:00:00.000Z') }));
    await writeRun(
      database,
      buildFinishedRun({ slot: new Date('2026-11-26T08:55:00.000Z'), quotes: [buildPricedQuoteSample({ pair: 'EURC/USDC' })] }),
    );
    await writeRun(database, buildFinishedRun({ slot: new Date('2026-11-26T08:50:00.000Z') }));
    const query = { ...QUERY, from: new Date('2026-11-26T08:50:00.000Z') };

    const pages = await allPages(readExport(database, query, 1));

    expect(pages).toEqual([
      [expect.objectContaining({ slot: new Date('2026-11-26T08:50:00.000Z') })],
      [expect.objectContaining({ slot: new Date('2026-11-26T09:00:00.000Z') })],
    ]);
  });
});
