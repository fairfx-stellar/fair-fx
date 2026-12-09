import { sorobanGuardContract, sorobanGuardSwapper } from '@fair-fx/core/stellar';
import type { E2eRun } from '../run/index.ts';
import type { CasePorts, MatrixSubject } from './matrix.types.ts';

/** The run's guard on testnet, read by simulation, with swaps the run's user signs. */
export function liveCasePorts(run: E2eRun): CasePorts {
  return {
    guard: sorobanGuardContract(run.endpoints, run.guardId),
    swapperFor: (venueCall) => sorobanGuardSwapper(run.endpoints, run.guardId, run.user.signer, venueCall),
  };
}

/** The run's user, swapping under its own policy; the issuer stands in as the third account. */
export function runSubject(run: E2eRun): MatrixSubject {
  return {
    key: run.key,
    user: run.user.account,
    venueId: run.venueId,
    unlistedVenueId: run.unlistedVenueId,
    thirdParty: run.issuer.account,
  };
}
