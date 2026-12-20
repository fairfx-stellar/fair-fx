import type { TimeRange } from '../request/index.ts';

/** The query string of `GET /v1/export.csv`, read. */
export interface ExportRequest extends TimeRange {
  readonly pair: string;
}
