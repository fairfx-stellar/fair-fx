import type { NetworkConfig, Signer } from '@fair-fx/core';
import { sorobanGuardContract, sorobanGuardWriter } from '@fair-fx/core/stellar';
import { deployedGuard } from './deployed-guard.ts';
import type { GuardPorts, GuardWritePorts } from './guard.types.ts';

/** The `fx_guard` of the network of `endpoints`. Throws a RequestError on a network with none deployed. Only reads. */
export function liveGuardPorts(endpoints: NetworkConfig): GuardPorts {
  return { guard: sorobanGuardContract(endpoints, deployedGuard(endpoints)) };
}

/** The `fx_guard` of the network of `endpoints`, changed through `signer`. Throws a RequestError on a network with none deployed. */
export function liveGuardWritePorts(endpoints: NetworkConfig, signer: Signer): GuardWritePorts {
  return { writer: sorobanGuardWriter(endpoints, deployedGuard(endpoints), signer) };
}
