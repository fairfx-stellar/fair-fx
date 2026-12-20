import { writeExport } from '@fair-fx/collector';
import { EXPORT_CSV_HEADER, exportCsvLines } from '@fair-fx/db/reads';
import { buildExportRow, pagesOf } from '@fair-fx/db/testing';

describe('writeExport', () => {
  it('writes the header, then each page in one write, and counts the rows', async () => {
    const chunks: string[] = [];
    const firstPage = [buildExportRow(), buildExportRow({ venue: 'aquarius' })];
    const secondPage = [buildExportRow({ venue: 'soroswap' })];

    const rows = await writeExport(pagesOf(firstPage, secondPage), (chunk) => Promise.resolve(void chunks.push(chunk)));

    expect(rows).toBe(3);
    expect(chunks).toEqual([EXPORT_CSV_HEADER, exportCsvLines(firstPage), exportCsvLines(secondPage)]);
  });

  it('writes the header alone when there is no page', async () => {
    const chunks: string[] = [];

    const rows = await writeExport(pagesOf(), (chunk) => Promise.resolve(void chunks.push(chunk)));

    expect(rows).toBe(0);
    expect(chunks).toEqual([EXPORT_CSV_HEADER]);
  });
});
