import { writeGuardPolicy, type GuardKey } from '@fair-fx/core';
import { sorobanGuardWriter } from '@fair-fx/core/stellar';
import { deployVenueCopy } from './deploy-venue-copy.ts';
import { issueRunTokens } from './issue-run-tokens.ts';
import { newFundedAccount } from './new-funded-account.ts';
import { runPolicy } from './run-policy.ts';
import { RunError } from './run.error.ts';
import type { E2eRun, RunNetwork } from './run.types.ts';

/**
 * Sets up a fresh run on `network`: two new accounts, two new tokens, a copy of the test venue that no
 * policy lists, and the user's policy on the guard.
 */
export async function startRun(network: RunNetwork): Promise<E2eRun> {
  const [issuer, user] = await Promise.all([newFundedAccount(), newFundedAccount()]);
  const unlistedVenueId = await deployVenueCopy(network, issuer);
  const { tokenIn, tokenOut } = await issueRunTokens(network, issuer, user, unlistedVenueId);
  const key: GuardKey = { owner: user.account, assetIn: tokenIn, assetOut: tokenOut };

  const writer = sorobanGuardWriter(network.endpoints, network.guardId, user.signer);
  const outcome = await writeGuardPolicy(writer, key, runPolicy(network.venueId));
  if ('refusal' in outcome) {
    throw new RunError(`fx_guard refused the run's policy: ${outcome.refusal}`);
  }

  return { ...network, issuer, user, key, unlistedVenueId };
}
