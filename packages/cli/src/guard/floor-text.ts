import type { GuardFloor, PinnedAsset } from '@fair-fx/sdk';
import { MILLISECONDS_PER_SECOND } from '../quote/index.ts';

/** The floor, the limit that set it and the market state: `91.5784630 EURC, limit 50 bps, market open`. */
export function floorText(floor: GuardFloor, output: PinnedAsset): string {
  return `${floor.floor} ${output.code}, limit ${floor.limitBps} bps, market ${floor.marketClosed ? 'closed' : 'open'}`;
}

/** When the prices the guard read were set: `prices from 2026-12-08T07:20:00.000Z`. */
export function pricesText(floor: GuardFloor): string {
  return `prices from ${new Date(floor.oracleTime * MILLISECONDS_PER_SECOND).toISOString()}`;
}
