import { ReferenceStatus } from '@fair-fx/core';
import { isoTime } from './iso-time.ts';
import { NO_PRICE } from './reference-row.constants.ts';
import type { ReferenceSample } from './run.types.ts';
import type { ReferenceRow } from './sample-row.types.ts';

/** The row a reference sample is stored as. A read that gave no price keeps its status and its reason. */
export function toReferenceRow({ source, reading }: ReferenceSample): ReferenceRow {
  const row = { source, symbol: reading.fiat, status: reading.status };

  switch (reading.status) {
    case ReferenceStatus.Ok:
      return {
        ...row,
        price: reading.price.toString(),
        decimals: reading.decimals,
        oracle_time: isoTime(reading.oracleTime),
        expires_at: isoTime(reading.expiresAt),
        reason: null,
      };
    case ReferenceStatus.Missing:
      return { ...row, ...NO_PRICE, reason: null };
    case ReferenceStatus.Invalid:
    case ReferenceStatus.Unavailable:
      return { ...row, ...NO_PRICE, reason: reading.reason };
  }
}
