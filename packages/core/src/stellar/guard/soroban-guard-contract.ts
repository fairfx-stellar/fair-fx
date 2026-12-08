import { Address, Contract, nativeToScVal, rpc, type xdr } from '@stellar/stellar-sdk';
import { DEFAULT_TIMEOUT_MS, type GuardContract, type GuardKey, type NetworkConfig } from '../../index.ts';
import { simulateRead, type SimulationNetwork } from '../simulation/index.ts';

export type GuardContractNetwork = SimulationNetwork & Pick<NetworkConfig, 'rpcUrl'>;

/** The `fx_guard` at `guardId` on `network`, read by simulation over Soroban RPC. Nothing is signed or sent. */
export function sorobanGuardContract(network: GuardContractNetwork, guardId: string): GuardContract {
  const server = new rpc.Server(network.rpcUrl, { timeout: DEFAULT_TIMEOUT_MS });
  const guard = new Contract(guardId);
  const read = async (call: xdr.Operation): Promise<unknown> => (await simulateRead(server, network, call)).value;
  const keyArgs = (key: GuardKey): xdr.ScVal[] =>
    [key.owner, key.assetIn, key.assetOut].map((address) => new Address(address).toScVal());
  const i128 = (amount: bigint): xdr.ScVal => nativeToScVal(amount, { type: 'i128' });

  return {
    getPolicy: (key) => read(guard.call('get_policy', ...keyArgs(key))),
    floor: (key, amountIn) => read(guard.call('floor', ...keyArgs(key), i128(amountIn))),
    check: (key, amountIn, amountOut) => read(guard.call('check', ...keyArgs(key), i128(amountIn), i128(amountOut))),
  };
}
