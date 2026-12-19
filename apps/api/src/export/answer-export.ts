import { Readable } from 'node:stream';
import type { ApiPlan } from '../plan/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { parseQuery, requirePair } from '../request/index.ts';
import { exportCsvChunks } from './export-csv-chunks.ts';
import { exportQuery } from './export-query.ts';
import { exportQuerySchema } from './export.schema.ts';
import { primed } from './primed.ts';

/**
 * `GET /v1/export.csv?pair=&from=&to=`: every stored quote of the pair in the range, as the CSV the
 * collector's `export` command writes. Throws a RequestError for a pair the API does not serve, or a
 * range that is empty or longer than 31 days. A range with no run answers with the header line alone.
 *
 * The first page is read before this resolves, so a database that is down still gets an error answer.
 * A read that fails after that can only end the stream early: the file is then cut short.
 */
export async function answerExport(ports: ApiPorts, plan: ApiPlan, rawQuery: unknown): Promise<Readable> {
  const request = parseQuery(exportQuerySchema, rawQuery);
  const pages = await primed(ports.exportPages(exportQuery(requirePair(plan, request.pair), request)));

  return Readable.from(exportCsvChunks(pages), { objectMode: false });
}
