import type { KeypairSigner } from '@fair-fx/core/stellar';
import { Asset } from '@stellar/stellar-sdk';
import { deploySac, mint } from './issuer-calls.ts';
import { openTrustline } from './open-trustline.ts';
import { TOKEN_IN_CODE, TOKEN_OUT_CODE, UNLISTED_VENUE_RESERVE, USER_BALANCE, VENUE_RESERVE } from './run.constants.ts';
import type { RunNetwork, RunTokens } from './run.types.ts';

/**
 * Issues the run's two tokens from `issuer` and deploys their SACs. The user can hold both and gets
 * input tokens to swap with; the listed venue and the unlisted one at `unlistedVenueId` get output
 * tokens to pay with.
 */
export async function issueRunTokens(
  network: RunNetwork,
  issuer: KeypairSigner,
  user: KeypairSigner,
  unlistedVenueId: string,
): Promise<RunTokens> {
  const assetIn = new Asset(TOKEN_IN_CODE, issuer.account);
  const assetOut = new Asset(TOKEN_OUT_CODE, issuer.account);

  const tokenIn = await deploySac(network, issuer, assetIn);
  const tokenOut = await deploySac(network, issuer, assetOut);
  await openTrustline(network, user, assetIn);
  await openTrustline(network, user, assetOut);
  await mint(network, issuer, tokenIn, user.account, USER_BALANCE);
  await mint(network, issuer, tokenOut, network.venueId, VENUE_RESERVE);
  await mint(network, issuer, tokenOut, unlistedVenueId, UNLISTED_VENUE_RESERVE);

  return { tokenIn, tokenOut };
}
