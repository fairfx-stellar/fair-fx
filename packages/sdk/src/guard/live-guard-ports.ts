import type { NetworkConfig, Signer } from '@fair-fx/core';
import { sorobanGuardContract, sorobanGuardWriter } from '@fair-fx/core/stellar';
import { RequestError } from '../request/index.ts';
import type { GuardPorts, GuardWritePorts } from './guard.types.ts';

/** The `fx_guard` of the network of `endpoints`. Throws a RequestError on a network with none deployed. Only reads. */
export function liveGuardPorts(endpoints: NetworkConfig): GuardPorts {
  if (endpoints.fxGuard === undefined) {
    throw new RequestError('no fx_guard is deployed on this network (config/networks.json has no fxGuard)');
  }

  return { guard: sorobanGuardContract(endpoints, endpoints.fxGuard) };
}

/** The `fx_guard` of the network of `endpoints`, changed through `signer`. Throws a RequestError on a network with none deployed. */
export function liveGuardWritePorts(endpoints: NetworkConfig, signer: Signer): GuardWritePorts {
  if (endpoints.fxGuard === undefined) {
    throw new RequestError('no fx_guard is deployed on this network (config/networks.json has no fxGuard)');
  }

  return { writer: sorobanGuardWriter(endpoints, endpoints.fxGuard, signer) };
}
