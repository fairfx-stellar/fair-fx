import { writeExport } from '@fair-fx/collector';
import { pagesOf } from '@fair-fx/collector/testing';
import { buildExportRow } from '@fair-fx/db/testing';

const HEADER =
  'slot,started_at,ledger,reference_state,pair,direction,venue,amount_in,amount_out,status,cause,reason,' +
  'shortfall_bps,quoted_at,reference_symbol,reference_status,reference_price,reference_decimals,' +
  'reference_oracle_time,reference_expires_at\r\n';

describe('writeExport', () => {
  it('writes the header, then one line per row in column order, and counts the rows', async () => {
    const chunks: string[] = [];
    const priced = buildExportRow();
    const failed = buildExportRow({
      venue: 'aquarius',
      amount_out: null,
      status: 'error',
      cause: 'timeout',
      reason: 'no answer, gave up',
      shortfall_bps: null,
    });

    const rows = await writeExport(pagesOf([priced], [failed]), (chunk) => Promise.resolve(void chunks.push(chunk)));

    expect(rows).toBe(2);
    expect(chunks).toEqual([
      HEADER,
      '2026-11-26T08:55:00.000Z,2026-11-26T08:56:00.000Z,65680158,fresh,USDC/EURC,base_to_quote,sdex,1000000000,' +
        '918509809,ok,,,-60,2026-11-26T08:56:01.250Z,EUR,ok,109531321156430,14,2026-11-26T08:55:00.000Z,' +
        '2027-01-27T03:40:16.000Z\r\n',
      '2026-11-26T08:55:00.000Z,2026-11-26T08:56:00.000Z,65680158,fresh,USDC/EURC,base_to_quote,aquarius,1000000000,' +
        ',error,timeout,"no answer, gave up",,2026-11-26T08:56:01.250Z,EUR,ok,109531321156430,14,' +
        '2026-11-26T08:55:00.000Z,2027-01-27T03:40:16.000Z\r\n',
    ]);
  });
});
