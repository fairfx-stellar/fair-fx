export { caseResult, errorCaseResult } from './case-result.ts';
export { caseVerdict } from './case-verdict.ts';
export { liveCasePorts, runSubject } from './live-case-ports.ts';
export { matrixTable } from './matrix-table.ts';
export {
  CaseDirection,
  CasePayee,
  CaseVenue,
  Expect,
  Verdict,
  type CaseAmounts,
  type CasePorts,
  type CaseResult,
  type Expectation,
  type MatrixSubject,
  type RuleCase,
} from './matrix.types.ts';
export { RULE_CASES } from './rule-cases.constants.ts';
export { caseSwap } from './case-swap.ts';
export { runMatrix } from './run-matrix.ts';
export { aboveReference, atFloor, reportsHighPaysLow, takesMore, underFloor } from './venue-amounts.ts';
