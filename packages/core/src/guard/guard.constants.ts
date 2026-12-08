import { GuardRefusal } from './guard.types.ts';

/** Each `fx_guard` error code and the refusal it means. */
export const GUARD_REFUSAL_BY_CODE: Readonly<Record<number, GuardRefusal>> = {
  1: GuardRefusal.NoPolicy,
  2: GuardRefusal.AmountOutOfRange,
  3: GuardRefusal.VenueNotAllowed,
  4: GuardRefusal.OracleMissing,
  5: GuardRefusal.OracleStale,
  6: GuardRefusal.OracleInvalid,
  7: GuardRefusal.MarketClosed,
  8: GuardRefusal.BelowFloor,
  9: GuardRefusal.OverSpent,
  10: GuardRefusal.MathOverflow,
  11: GuardRefusal.InvalidPolicy,
  12: GuardRefusal.InvalidAsset,
};

/** How the Soroban host names a contract error in a failed simulation: `Error(Contract, #8)`. */
export const CONTRACT_ERROR_PATTERN = /Error\(Contract, #(\d+)\)/;
