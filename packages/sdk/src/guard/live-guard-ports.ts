import type { NetworkConfig } from '@fair-fx/core';
import { sorobanGuardContract } from '@fair-fx/core/stellar';
import { RequestError } from '../request/index.ts';
import type { GuardPorts } from './guard.types.ts';

/** The `fx_guard` of the network of `endpoints`. Throws a RequestError on a network with none deployed. Only reads. */
export function liveGuardPorts(endpoints: NetworkConfig): GuardPorts {
  if (endpoints.fxGuard === undefined) {
    throw new RequestError('no fx_guard is deployed on this network (config/networks.json has no fxGuard)');
  }

  return { guard: sorobanGuardContract(endpoints, endpoints.fxGuard) };
}
