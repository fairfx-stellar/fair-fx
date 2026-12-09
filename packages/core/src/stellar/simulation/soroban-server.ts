import { rpc } from '@stellar/stellar-sdk';
import { DEFAULT_TIMEOUT_MS, type NetworkConfig } from '../../index.ts';

export type SorobanServerNetwork = Pick<NetworkConfig, 'rpcUrl'>;

/** The Soroban RPC node of `network`. `timeoutMs` bounds each request. */
export function sorobanServer(network: SorobanServerNetwork, timeoutMs: number = DEFAULT_TIMEOUT_MS): rpc.Server {
  return new rpc.Server(network.rpcUrl, { timeout: timeoutMs });
}
