import { CaseKind, type MatrixCase } from './matrix-case.types.ts';
import type { CasePorts, CaseResult, MatrixSubject } from './matrix.types.ts';
import { oracleCase } from './oracle-case.ts';
import { pathPaymentCase } from './path-payment-case.ts';
import { policyCase } from './policy-case.ts';
import { swapCase } from './swap-case.ts';

/** Runs `matrixCase` the way its kind is run. */
export function caseRun(ports: CasePorts, subject: MatrixSubject, matrixCase: MatrixCase): Promise<CaseResult> {
  switch (matrixCase.kind) {
    case CaseKind.Swap:
      return swapCase(ports, subject, matrixCase);
    case CaseKind.PolicyWrite:
      return policyCase(ports, subject, matrixCase);
    case CaseKind.PathPayment:
      return pathPaymentCase(ports, subject, matrixCase);
    case CaseKind.Oracle:
      return oracleCase(ports, subject, matrixCase);
  }
}
