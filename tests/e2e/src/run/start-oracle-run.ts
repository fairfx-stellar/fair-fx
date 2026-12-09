import { writeGuardPolicy } from '@fair-fx/core';
import { sorobanGuardWriter } from '@fair-fx/core/stellar';
import { Address, nativeToScVal } from '@stellar/stellar-sdk';
import { deployContractCopy } from './deploy-contract-copy.ts';
import { runPolicy } from './run-policy.ts';
import { ORACLE_DECIMALS } from './run.constants.ts';
import { RunError } from './run.error.ts';
import type { E2eRun, OracleRun } from './run.types.ts';

/**
 * Deploys `run`'s own copy of the test oracle, with no price, and a copy of the run's guard bound to it,
 * then sets the user's policy on that copy. The issuer deploys both. The guard copy runs the same code as
 * the run's guard.
 */
export async function startOracleRun(run: E2eRun): Promise<OracleRun> {
  const { testOracle } = run.endpoints;
  if (testOracle === undefined) {
    throw new RunError('no test-oracle is deployed on this network (config/networks.json has no testOracle)');
  }

  const oracleId = await deployContractCopy(run, run.issuer, testOracle, [nativeToScVal(ORACLE_DECIMALS, { type: 'u32' })]);
  const guardId = await deployContractCopy(run, run.issuer, run.guardId, [new Address(oracleId).toScVal()]);

  const writer = sorobanGuardWriter(run.endpoints, guardId, run.user.signer);
  const outcome = await writeGuardPolicy(writer, run.key, runPolicy(run.venueId));
  if ('refusal' in outcome) {
    throw new RunError(`the guard copy refused the run's policy: ${outcome.refusal}`);
  }

  return { ...run, guardId, oracleId };
}
