import { EXPORT_CSV_HEADER, exportCsvLines, type ExportRow } from '@fair-fx/db/reads';
import type { ChunkWriter } from './export.types.ts';

/** Writes the header, then each page of `pages` as CSV, one write per page. Resolves to the number of rows. */
export async function writeExport(pages: AsyncIterable<readonly ExportRow[]>, write: ChunkWriter): Promise<number> {
  await write(EXPORT_CSV_HEADER);
  let rows = 0;
  for await (const page of pages) {
    await write(exportCsvLines(page));
    rows += page.length;
  }

  return rows;
}
