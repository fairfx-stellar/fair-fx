import { Contract, nativeToScVal, type xdr } from '@stellar/stellar-sdk';
import type { GuardContract } from '../../index.ts';
import { simulateRead, sorobanServer, type SimulationNetwork, type SorobanServerNetwork } from '../simulation/index.ts';
import { guardKeyArgs } from './guard-key-args.ts';
import { withGuardRefusals } from './with-guard-refusals.ts';

export type GuardContractNetwork = SimulationNetwork & SorobanServerNetwork;

/**
 * The `fx_guard` at `guardId` on `network`, read by simulation over Soroban RPC. Nothing is signed or sent.
 * A refusal of the guard rejects as a GuardRefusalError.
 */
export function sorobanGuardContract(network: GuardContractNetwork, guardId: string): GuardContract {
  const server = sorobanServer(network);
  const guard = new Contract(guardId);
  const read = (call: xdr.Operation): Promise<unknown> =>
    withGuardRefusals(guardId, async () => (await simulateRead(server, network, call)).value);
  const i128 = (amount: bigint): xdr.ScVal => nativeToScVal(amount, { type: 'i128' });

  return {
    getPolicy: (key) => read(guard.call('get_policy', ...guardKeyArgs(key))),
    floor: (key, amountIn) => read(guard.call('floor', ...guardKeyArgs(key), i128(amountIn))),
    check: (key, amountIn, amountOut) => read(guard.call('check', ...guardKeyArgs(key), i128(amountIn), i128(amountOut))),
  };
}
