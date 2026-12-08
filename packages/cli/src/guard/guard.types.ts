import type { ClosedHoursKind, Direction, GuardPorts, GuardWritePorts, Network } from '@fair-fx/sdk';

/** The `fx_guard` commands of the CLI, as typed after `fairfx`. */
export enum GuardCommand {
  PolicyShow = 'policy show',
  PolicySet = 'policy set',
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

/** `policy set`: the owner is the account of the key, `owner` only confirms it. */
export interface PolicySetArgs extends Omit<GuardArgs, 'owner'> {
  readonly command: GuardCommand.PolicySet;
  readonly owner?: string | undefined;
  readonly maxShortfallBps: number;
  /** In whole units of the input token, as typed. */
  readonly maxAmount: string;
  readonly maxOracleAge?: number | undefined;
  readonly closed: ClosedHoursKind;
  /** Set only with `closed` at `limit`. */
  readonly closedLimitBps?: number | undefined;
  readonly venues: readonly string[];
}

export type GuardCommandArgs = PolicyShowArgs | PolicySetArgs | FloorArgs | CheckArgs;

/** A signer built from the key in the environment, and the account it signs for. */
export interface CliSigner {
  readonly account: string;
  readonly ports: GuardWritePorts;
}

/** The guard of the network, built only when a command needs it, so a read never asks for a key. */
export interface GuardCommandPorts {
  readonly read: () => GuardPorts;
  readonly write: () => CliSigner;
}

/** What a guard command prints, and whether the guard refused: the CLI then exits with 1. */
export interface GuardCommandResult {
  readonly lines: readonly string[];
  readonly refused: boolean;
}
