import type { NetworkConfig } from '@fair-fx/core';
import { RequestError } from '../request/index.ts';

/** The contract ID of the `fx_guard` on the network of `endpoints`. Throws a RequestError on a network with none deployed. */
export function deployedGuard(endpoints: NetworkConfig): string {
  if (endpoints.fxGuard === undefined) {
    throw new RequestError('no fx_guard is deployed on this network (config/networks.json has no fxGuard)');
  }

  return endpoints.fxGuard;
}
