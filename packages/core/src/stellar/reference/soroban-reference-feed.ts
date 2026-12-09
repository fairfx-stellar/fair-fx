import { Contract, xdr } from '@stellar/stellar-sdk';
import type { NetworkConfig, ReferenceFeed } from '../../index.ts';
import { simulateRead, sorobanServer, type SimulationNetwork } from '../simulation/index.ts';
import { fiatAsset } from './fiat-asset.ts';

export type ReferenceFeedNetwork = SimulationNetwork & Pick<NetworkConfig, 'rpcUrl' | 'reflectorFiatFeed'>;

/** The Reflector fiat feed of `network`, read by simulation over Soroban RPC. */
export function sorobanReferenceFeed(network: ReferenceFeedNetwork): ReferenceFeed {
  const server = sorobanServer(network);
  const feed = new Contract(network.reflectorFiatFeed);
  const read = async (call: xdr.Operation): Promise<unknown> => (await simulateRead(server, network, call)).value;

  return {
    decimals: () => read(feed.call('decimals')),
    lastPrice: (fiat) => read(feed.call('lastprice', fiatAsset(fiat))),
    expires: (fiat) => read(feed.call('expires', fiatAsset(fiat))),
  };
}
