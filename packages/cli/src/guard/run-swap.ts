import { swap, type Pair } from '@fair-fx/sdk';
import type { GuardCommandPorts, GuardCommandResult, SwapArgs } from './guard.types.ts';
import { swapLines } from './swap-lines.ts';

/** Swaps what `args` asks in the mode of its venue, signed with the key of the environment as the user. */
export async function runSwap(ports: GuardCommandPorts, pairs: readonly Pair[], args: SwapArgs): Promise<GuardCommandResult> {
  const signer = ports.swap();
  const report = await swap(signer.ports, pairs, { ...args, user: signer.account });

  return { lines: swapLines(report), refused: 'refusal' in report.outcome };
}
