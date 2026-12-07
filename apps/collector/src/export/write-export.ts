import type { ExportRow } from '@fair-fx/db/reads';
import { csvLine } from './csv.ts';
import { EXPORT_COLUMNS } from './export.constants.ts';
import type { ChunkWriter } from './export.types.ts';

/** Writes the header, then each page of `pages` as CSV, one write per page. Resolves to the number of rows. */
export async function writeExport(pages: AsyncIterable<readonly ExportRow[]>, write: ChunkWriter): Promise<number> {
  await write(csvLine(EXPORT_COLUMNS));
  let rows = 0;
  for await (const page of pages) {
    await write(page.map((row) => csvLine(EXPORT_COLUMNS.map((column) => row[column]))).join(''));
    rows += page.length;
  }

  return rows;
}
