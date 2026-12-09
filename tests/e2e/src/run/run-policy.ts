import { ClosedHoursKind, Fiat, type GuardPolicy } from '@fair-fx/core';
import {
  RUN_MAX_AMOUNT_IN,
  RUN_MAX_ORACLE_AGE_SECONDS,
  RUN_MAX_SHORTFALL_BPS,
  TOKEN_DECIMALS,
} from './run.constants.ts';

/** The policy a run sets: its input token priced as USD, its output as EUR, swapped only on `venueId`. */
export function runPolicy(venueId: string): GuardPolicy {
  return {
    fiatIn: Fiat.Usd,
    fiatOut: Fiat.Eur,
    decimalsIn: TOKEN_DECIMALS,
    decimalsOut: TOKEN_DECIMALS,
    maxShortfallBps: RUN_MAX_SHORTFALL_BPS,
    maxOracleAge: RUN_MAX_ORACLE_AGE_SECONDS,
    closedHours: { kind: ClosedHoursKind.None },
    maxAmountIn: RUN_MAX_AMOUNT_IN,
    venues: [venueId],
  };
}
