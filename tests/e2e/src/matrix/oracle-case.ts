import { CaseKind, type OracleCase } from './matrix-case.types.ts';
import type { CasePorts, CaseResult, MatrixSubject } from './matrix.types.ts';
import { OracleState } from './oracle-setup.types.ts';
import { priceAgeResult } from './price-age-result.ts';
import { swapCase } from './swap-case.ts';

/**
 * Sets the run's oracle copy as `oracle` says, then swaps as its swap case does. A price is set for a
 * time `ageSeconds` before the latest ledger closed, so it is at least that old when the guard reads it.
 * When the swap was applied, the result also gives the price's age in the ledger that applied it.
 */
export async function oracleCase(ports: CasePorts, subject: MatrixSubject, oracle: OracleCase): Promise<CaseResult> {
  const swap = { ...oracle, kind: CaseKind.Swap } as const;
  const { oracle: setup } = oracle;
  if (setup.kind === OracleState.Missing) {
    return swapCase(ports, subject, swap);
  }

  const priceTime = (await ports.ledgerTime()) - setup.ageSeconds;
  await ports.setOraclePrice(setup.price, BigInt(priceTime));

  const result = await swapCase(ports, subject, swap);
  if (result.transaction === undefined) {
    return result;
  }

  const appliedAt = await ports.transactionTime(result.transaction);

  return priceAgeResult(result, oracle.expected, appliedAt - priceTime);
}
