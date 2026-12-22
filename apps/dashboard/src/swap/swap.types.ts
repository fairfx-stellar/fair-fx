import type { Direction, PinnedAsset, SwapAssets, VenueId } from '@fair-fx/core';
import type { FloorOutcome, GuardPolicy, QuoteReport } from '@fair-fx/sdk';
import type { AccountHoldings } from '../chain/index.ts';
import type { WalletStatus } from '../wallet/index.ts';

/** What stands between the person and the review of a swap, the first that holds. `Ready` when nothing does. */
export enum Stage {
  /** The answers for this amount are not there yet. */
  Reading = 'reading',
  NoWallet = 'no_wallet',
  WrongNetwork = 'wrong_network',
  /** The account does not exist on Testnet. */
  NoAccount = 'no_account',
  /** The account has no trustline for the token it would pay, or for the one it would get. */
  NoPaidToken = 'no_paid_token',
  NoGotToken = 'no_got_token',
  /** Not one stroop of XLM for the network fee. */
  NoFee = 'no_fee',
  NoLimit = 'no_limit',
  Paused = 'paused',
  NoAmount = 'no_amount',
  OverBalance = 'over_balance',
  /** More than the limit lets through in one swap. */
  OverMost = 'over_most',
  /** Worth too little to compare with the FX rate. */
  TooSmall = 'too_small',
  MarketClosed = 'market_closed',
  /** No FX rate, or one the limit calls too old. */
  NoRate = 'no_rate',
  /** The guard cannot work with the limit as it was set. */
  LimitBroken = 'limit_broken',
  /** The network or the venues did not answer. */
  NoAnswer = 'no_answer',
  NoVenue = 'no_venue',
  UnderFloor = 'under_floor',
  Ready = 'ready',
}

/** What a venue can do for the swap. */
export enum OfferState {
  Good = 'good',
  UnderFloor = 'under_floor',
  /** A price, and no FX rate to judge it by. */
  Unjudged = 'unjudged',
  NoRoute = 'no_route',
  Failed = 'failed',
  /** The limit does not name the venue, so the guard refuses it. */
  Barred = 'barred',
  /** No swap can go through it yet. It is not asked. */
  NotYet = 'not_yet',
  /** Its answer is not there yet. */
  Asked = 'asked',
}

/** What was asked of the venues and the guard in one go, for one amount. */
export interface Reading {
  readonly report: QuoteReport;
  /** The floor of the guard, or its refusal. `null` without a wallet: there is no limit to ask about. */
  readonly floor: FloorOutcome | null;
}

/** What a swap is held to. Amounts in whole units of the token that comes back. */
export interface Terms {
  /** What the amount is worth at the FX rate, `null` when there is none to go by. */
  readonly fair: string | null;
  /** The least the swap may pay, `null` without a limit or an FX rate. */
  readonly floor: string | null;
  readonly limitBps: number;
}

/** One venue for the swap. */
export interface Offer {
  readonly venue: VenueId;
  readonly state: OfferState;
  /** In whole units of the token that comes back. */
  readonly pays: string | null;
  /** How much less than the FX rate, in basis points. Negative is more. */
  readonly gapBps: number | null;
}

/** All that is known when the page is drawn. */
export interface Situation {
  readonly wallet: WalletStatus;
  readonly wrongNetwork: boolean;
  readonly tokens: SwapAssets;
  /** In the smallest unit. `null` when nothing is typed, or zero. */
  readonly amount: bigint | null;
  /** `null` until they are read. */
  readonly holdings: AccountHoldings | null;
  /** `undefined` until it is read, `null` when there is no limit. */
  readonly policy: GuardPolicy | null | undefined;
  readonly reading: Reading | null;
  readonly pick: Offer | null;
  /** Whether the last try to read any of it failed. */
  readonly failed: boolean;
}

/** One swap as it was reviewed: what is signed is held against it. Amounts in whole units. */
export interface SwapPlan {
  readonly account: string;
  readonly walletName: string;
  readonly direction: Direction;
  readonly input: PinnedAsset;
  readonly output: PinnedAsset;
  readonly amount: string;
  readonly venue: VenueId;
  readonly pays: string;
  readonly fair: string;
  readonly floor: string;
  readonly limitBps: number;
  readonly balance: string;
}
