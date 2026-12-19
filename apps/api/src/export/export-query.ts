import { ReferenceSource } from '@fair-fx/core';
import type { ExportQuery } from '@fair-fx/db/reads';
import type { PlannedPair } from '../plan/index.ts';
import type { TimeRange } from '../request/index.ts';

/** What to read for an export of `planned` over `range`: every quote, with the Reflector fiat price it is compared with. */
export function exportQuery(planned: PlannedPair, range: TimeRange): ExportQuery {
  return {
    pair: planned.pair.id,
    referenceSource: ReferenceSource.ReflectorFx,
    referenceSymbol: planned.referenceFiat,
    from: range.from,
    to: range.to,
  };
}
