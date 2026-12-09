import { CaseDirection, CasePayee, CaseVenue, type SwapCase } from './matrix-case.types.ts';
import type { CaseSwap, MatrixSubject } from './matrix.types.ts';

/** The key, venue and payee `swap` picks, among those of `subject`. */
export function caseSwap(subject: MatrixSubject, swap: SwapCase): CaseSwap {
  const { key } = subject;

  return {
    key: swap.direction === CaseDirection.Policy ? key : { ...key, assetIn: key.assetOut, assetOut: key.assetIn },
    venueId: swap.venue === CaseVenue.Listed ? subject.venueId : subject.unlistedVenueId,
    payTo: swap.payee === CasePayee.User ? subject.user : subject.thirdParty,
  };
}
