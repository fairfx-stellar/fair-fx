import type {
  ClosedHoursKind,
  GuardAmountRequest,
  GuardCheckRequest,
  GuardPorts,
  GuardRequest,
  GuardWritePorts,
  Network,
  SetPolicyRequest,
  SwapPorts,
  SwapRequest,
} from '@fair-fx/sdk';

/** The `fx_guard` commands of the CLI, as typed after `fairfx`. */
export enum GuardCommand {
  PolicyShow = 'policy show',
  PolicySet = 'policy set',
  Floor = 'floor',
  Check = 'check',
  Swap = 'swap',
}

/** What every guard command adds to the SDK request it makes: the network to ask. */
export interface OnNetwork {
  readonly network: Network;
}

export interface PolicyShowArgs extends GuardRequest, OnNetwork {
  readonly command: GuardCommand.PolicyShow;
}

export interface FloorArgs extends GuardAmountRequest, OnNetwork {
  readonly command: GuardCommand.Floor;
}

export interface CheckArgs extends GuardCheckRequest, OnNetwork {
  readonly command: GuardCommand.Check;
}

/** `policy set`: the owner is the account of the key, `owner` only confirms it. */
export interface PolicySetArgs extends Omit<SetPolicyRequest, 'owner' | 'closedHours' | 'venues'>, OnNetwork {
  readonly command: GuardCommand.PolicySet;
  readonly owner?: string | undefined;
  readonly closed: ClosedHoursKind;
  /** Set only with `closed` at `limit`. */
  readonly closedLimitBps?: number | undefined;
  readonly venues: readonly string[];
}

/** `swap`: the user is the account of the key, `owner` names whose policy applies. */
export interface SwapArgs extends Omit<SwapRequest, 'user'>, OnNetwork {
  readonly command: GuardCommand.Swap;
}

export type GuardCommandArgs = PolicyShowArgs | PolicySetArgs | FloorArgs | CheckArgs | SwapArgs;

/** Ports that sign with the key in the environment, and the account the key signs for. */
export interface CliSigner<Ports> {
  readonly account: string;
  readonly ports: Ports;
}

/** The guard of the network, built only when a command needs it, so a read never asks for a key. */
export interface GuardCommandPorts {
  readonly read: () => GuardPorts;
  readonly write: () => CliSigner<GuardWritePorts>;
  readonly swap: () => CliSigner<SwapPorts>;
}

/** What a guard command prints, and whether the guard refused: the CLI then exits with 1. */
export interface GuardCommandResult {
  readonly lines: readonly string[];
  readonly refused: boolean;
}
