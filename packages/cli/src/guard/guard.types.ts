import type { Direction, Network } from '@fair-fx/sdk';

/** The `fx_guard` commands of the CLI, as typed after `fairfx`. */
export enum GuardCommand {
  PolicyShow = 'policy show',
  Floor = 'floor',
  Check = 'check',
}

/** What every guard command is asked: whose policy, for which direction, on which network. */
export interface GuardArgs {
  /** The account that set the policy, `G...`. */
  readonly owner: string;
  /** `BASE/QUOTE`, for example `USDC/EURC`. */
  readonly pair: string;
  readonly direction: Direction;
  readonly network: Network;
}

export interface PolicyShowArgs extends GuardArgs {
  readonly command: GuardCommand.PolicyShow;
}

export interface FloorArgs extends GuardArgs {
  readonly command: GuardCommand.Floor;
  /** In whole units of the input token, as typed. */
  readonly amount: string;
}

export interface CheckArgs extends GuardArgs {
  readonly command: GuardCommand.Check;
  /** In whole units of the input token, as typed. */
  readonly amount: string;
  /** In whole units of the output token, as typed: what the swap would pay. */
  readonly amountOut: string;
}

export type GuardCommandArgs = PolicyShowArgs | FloorArgs | CheckArgs;

/** What a guard command prints, and whether the guard refused: the CLI then exits with 1. */
export interface GuardCommandResult {
  readonly lines: readonly string[];
  readonly refused: boolean;
}
