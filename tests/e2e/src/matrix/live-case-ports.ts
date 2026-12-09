import { guardKeyArgs, sorobanGuardContract, sorobanGuardSwapper } from '@fair-fx/core/stellar';
import { RunError, setOraclePrice, type E2eRun, type OracleRun } from '../run/index.ts';
import { authRejection, callGuardAs, guardRefusal, setPolicyAs } from './live-guard-calls.ts';
import { liveLedgerTime } from './live-ledger-time.ts';
import { livePathPayment } from './live-path-payment.ts';
import { liveTransactionTime } from './live-transaction-time.ts';
import { PolicyWriter, type CasePorts, type MatrixSubject } from './matrix.types.ts';

/**
 * The run's guard on testnet, read by simulation, with swaps and policy writes the run's user signs. The
 * other writer is the issuer, which owns no policy and makes the SDEX offer Mode B swaps against. For an
 * oracle run the guard is the copy bound to the run's oracle copy, whose prices the issuer sets.
 */
export function liveCasePorts(run: E2eRun | OracleRun): CasePorts {
  return {
    guard: sorobanGuardContract(run.endpoints, run.guardId),
    swapperFor: (venueCall) => sorobanGuardSwapper(run.endpoints, run.guardId, run.user.signer, venueCall),
    setPolicy: (writer, key, policy) => setPolicyAs(run, writer === PolicyWriter.Owner ? run.user : run.issuer, key, policy),
    removePolicy: (key) => callGuardAs(run, run.user, 'remove_policy', guardKeyArgs(key)),
    authRejection: (error) => authRejection(run, error),
    guardRefusal: (error) => guardRefusal(run, error),
    ledgerTime: () => liveLedgerTime(run),
    ...livePathPayment(run),
    setOraclePrice: (price, timestamp) =>
      'oracleId' in run
        ? setOraclePrice(run, price, timestamp)
        : Promise.reject(new RunError("the run's guard reads the real feed, whose prices no run sets")),
    transactionTime: (hash) => liveTransactionTime(run, hash),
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
