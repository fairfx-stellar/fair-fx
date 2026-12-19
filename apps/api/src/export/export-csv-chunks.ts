import { EXPORT_CSV_HEADER, exportCsvLines, type ExportRow } from '@fair-fx/db/reads';

/** An export as CSV: the header line, then the lines of each page of `pages`. */
export async function* exportCsvChunks(pages: AsyncIterable<readonly ExportRow[]>): AsyncGenerator<string> {
  yield EXPORT_CSV_HEADER;
  for await (const page of pages) {
    yield exportCsvLines(page);
  }
}
