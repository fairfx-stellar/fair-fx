import { swapAssets, type Pair } from '@fair-fx/core';
import { requestAccount, requestedPair } from '../request/index.ts';
import type { GuardRequest, ResolvedGuardRequest } from './guard.types.ts';

/** `request` with its pair looked up in `pairs`. Throws a RequestError for an unknown pair or an owner that is not an account ID. */
export function resolveGuardRequest(pairs: readonly Pair[], request: GuardRequest): ResolvedGuardRequest {
  const pair = requestedPair(pairs, request.pair);
  const owner = requestAccount(request.owner, 'owner');
  const assets = swapAssets(pair, request.direction);

  return {
    subject: { pair, direction: request.direction, owner, ...assets },
    key: { owner, assetIn: assets.input.contract, assetOut: assets.output.contract },
  };
}
