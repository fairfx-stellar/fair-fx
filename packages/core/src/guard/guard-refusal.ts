import { errorMessage } from '../shared/index.ts';
import { CONTRACT_ERROR_PATTERN, GUARD_REFUSAL_BY_CODE } from './guard.constants.ts';
import type { GuardRefusal } from './guard.types.ts';

/** The refusal a failed `fx_guard` call carries in its message, or `null` when it failed for another reason. */
export function guardRefusalOf(error: unknown): GuardRefusal | null {
  const code = CONTRACT_ERROR_PATTERN.exec(errorMessage(error))?.[1];

  return code === undefined ? null : (GUARD_REFUSAL_BY_CODE[Number(code)] ?? null);
}
