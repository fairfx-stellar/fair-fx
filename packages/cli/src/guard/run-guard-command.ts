import { DEFAULT_MARKET_HOURS, guardCheck, guardFloor, setPolicy, showPolicy, type Pair } from '@fair-fx/sdk';
import { checkLines } from './check-lines.ts';
import { closedHoursOf } from './closed-hours-of.ts';
import { floorLines } from './floor-lines.ts';
import { GuardCommand, type GuardCommandArgs, type GuardCommandPorts, type GuardCommandResult, type PolicySetArgs } from './guard.types.ts';
import { policyLines } from './policy-lines.ts';
import { policySetLines } from './policy-set-lines.ts';
import { runSwap } from './run-swap.ts';
import { signingOwner } from './signing-owner.ts';

/** Asks the guard what `args` asks, and gives the lines to print. Only `policy set` and `swap` sign and send. */
export async function runGuardCommand(
  ports: GuardCommandPorts,
  pairs: readonly Pair[],
  args: GuardCommandArgs,
): Promise<GuardCommandResult> {
  switch (args.command) {
    case GuardCommand.PolicyShow:
      return { lines: policyLines(await showPolicy(ports.read(), pairs, args)), refused: false };
    case GuardCommand.PolicySet:
      return runPolicySet(ports, pairs, args);
    case GuardCommand.Floor: {
      const report = await guardFloor(ports.read(), pairs, args);

      return { lines: floorLines(report), refused: 'refusal' in report.outcome };
    }

    case GuardCommand.Check: {
      const report = await guardCheck(ports.read(), pairs, args);

      return { lines: checkLines(report), refused: report.refusal !== null };
    }

    case GuardCommand.Swap:
      return runSwap(ports, pairs, args);
  }
}

/** Sets the policy `args` describes, signed with the key of the environment. */
export async function runPolicySet(
  ports: GuardCommandPorts,
  pairs: readonly Pair[],
  args: PolicySetArgs,
): Promise<GuardCommandResult> {
  const signer = ports.write();
  const report = await setPolicy(signer.ports, pairs, {
    ...args,
    owner: signingOwner(args.owner, signer.account),
    closedHours: closedHoursOf(args.closed, args.closedLimitBps, DEFAULT_MARKET_HOURS.closedWindow),
  });

  return { lines: policySetLines(report), refused: 'refusal' in report.outcome };
}
