import { guardCheck, guardFloor, showPolicy, type GuardPorts, type Pair } from '@fair-fx/sdk';
import { checkLines } from './check-lines.ts';
import { floorLines } from './floor-lines.ts';
import { GuardCommand, type GuardCommandArgs, type GuardCommandResult } from './guard.types.ts';
import { policyLines } from './policy-lines.ts';

/** Asks the guard of `ports` what `args` asks, and gives the lines to print. Reads only. */
export async function runGuardCommand(
  ports: GuardPorts,
  pairs: readonly Pair[],
  args: GuardCommandArgs,
): Promise<GuardCommandResult> {
  switch (args.command) {
    case GuardCommand.PolicyShow:
      return { lines: policyLines(await showPolicy(ports, pairs, args)), refused: false };
    case GuardCommand.Floor: {
      const report = await guardFloor(ports, pairs, args);

      return { lines: floorLines(report), refused: 'refusal' in report.outcome };
    }

    case GuardCommand.Check: {
      const report = await guardCheck(ports, pairs, args);

      return { lines: checkLines(report), refused: report.refusal !== null };
    }
  }
}
