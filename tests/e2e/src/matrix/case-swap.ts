import { CaseDirection, CasePayee, CaseVenue, type CaseSwap, type MatrixSubject, type RuleCase } from './matrix.types.ts';

/** The key, venue and payee `ruleCase` picks, among those of `subject`. */
export function caseSwap(subject: MatrixSubject, ruleCase: RuleCase): CaseSwap {
  const { key } = subject;

  return {
    key: ruleCase.direction === CaseDirection.Policy ? key : { ...key, assetIn: key.assetOut, assetOut: key.assetIn },
    venueId: ruleCase.venue === CaseVenue.Listed ? subject.venueId : subject.unlistedVenueId,
    payTo: ruleCase.payee === CasePayee.User ? subject.user : subject.thirdParty,
  };
}
