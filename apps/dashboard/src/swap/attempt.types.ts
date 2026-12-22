import type { GuardRefusal, Signer } from '@fair-fx/core';
import type { SwapPorts } from '@fair-fx/sdk';
import type { SwapActivity } from '../activity/index.ts';
import type { SwapPlan } from './swap.types.ts';

/** How far a swap is that a person asked to sign. */
export enum AttemptPhase {
  /** The guard and the venue are asked once more, and the transaction is built. */
  Checking = 'checking',
  /** The wallet has it. Until the signature is back nothing can be sent. */
  Signing = 'signing',
  /** Signed. From here on it cannot be called back. */
  Sending = 'sending',
  /** The network did not say what became of it, so it is looked up. */
  Asking = 'asking',
  Done = 'done',
}

/** Why there is no signature to send. The person can look at the swap again and sign it then. */
export enum UnsignedCause {
  /** The wallet gave none: the person refused, or closed it. */
  Refused = 'refused',
  /** Called back on this page. A signature that still comes is not used. */
  Canceled = 'canceled',
  /** The transaction ran out while the wallet had it. */
  TimedOut = 'timed_out',
  /** The FX rate moved, so the floor to sign is not the one that was shown. */
  FloorMoved = 'floor_moved',
  /** Another account or another network was chosen in the wallet. */
  WalletChanged = 'wallet_changed',
}

export enum EndKind {
  Swapped = 'swapped',
  /** By the guard, or by the network at the floor. */
  Refused = 'refused',
  Unsigned = 'unsigned',
  /** The venue had no price any more. */
  NoQuote = 'no_quote',
  /** Something failed before anything was sent. */
  NotSent = 'not_sent',
  /** Sent, and never applied: the network did not accept it, or its time is over. It cannot be applied any more. */
  NotTaken = 'not_taken',
  /** Applied and failed for another reason than the floor. The fee was paid. */
  Undone = 'undone',
  /** Sent, and nobody could say yet whether it was applied. */
  Unknown = 'unknown',
}

/** A swap that went through. Amounts in whole units. */
export interface SwappedEnd {
  readonly kind: EndKind.Swapped;
  readonly hash: string;
  /** `null` when the network applied it and the amount could not be read. */
  readonly received: string | null;
  readonly fair: string;
  readonly floor: string;
  readonly shortfallBps: number | null;
}

/** What became of a swap. */
export type SwapEnd =
  | SwappedEnd
  /** With `hash` the network applied it and undid it, and the fee was paid. Without, nothing was sent. */
  | { readonly kind: EndKind.Refused; readonly refusal: GuardRefusal; readonly hash: string | null }
  | { readonly kind: EndKind.Unsigned; readonly cause: UnsignedCause }
  | { readonly kind: EndKind.NoQuote }
  | { readonly kind: EndKind.NotSent; readonly detail: string }
  | { readonly kind: EndKind.NotTaken }
  | { readonly kind: EndKind.Undone; readonly hash: string; readonly code: string | null }
  | { readonly kind: EndKind.Unknown; readonly hash: string };

/** What the wallet is asked to sign, read from the transaction itself. */
export interface AskedToSign {
  readonly hash: string;
  /** The network refuses it after this time, in milliseconds since 1970. */
  readonly until: number;
  /** The most it can cost, in XLM. */
  readonly fee: string;
}

/** One try to swap, from the click on "Sign" to its end. */
export interface Attempt {
  readonly id: string;
  /** When it was asked, as an ISO time. */
  readonly at: string;
  readonly plan: SwapPlan;
  readonly phase: AttemptPhase;
  readonly asked: AskedToSign | null;
  readonly signedAt: string | null;
  readonly end: SwapEnd | null;
}

/** What a try reaches outside for. */
export interface SwapTools {
  readonly signer: Signer;
  portsFor(signer: Signer): SwapPorts;
  /** Whether the wallet still has the account of the plan, on Testnet. */
  isSame(): Promise<boolean>;
  keep(entry: SwapActivity): void;
  /** What the network knows of a sent swap: its end, or `null` when it cannot say yet. */
  lookUp(asked: AskedToSign, plan: SwapPlan): Promise<SwapEnd | null>;
  /** Waits until the network is asked again. Resolves to `false` when the asking is over. */
  rest(): Promise<boolean>;
  now(): Date;
}
