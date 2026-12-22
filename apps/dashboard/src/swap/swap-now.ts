import type { SwapAssets, VenueId } from '@fair-fx/core';
import type { Direction, GuardPolicy } from '@fair-fx/sdk';
import { type AccountHoldings, heldOf } from '../chain/index.ts';
import type { WalletState } from '../wallet/index.ts';
import { unitsOf } from './amount.ts';
import { offersOf, pickOf } from './offers.ts';
import { stageOf } from './stage.ts';
import { type Offer, type Reading, type Situation, Stage, type SwapPlan, type Terms } from './swap.types.ts';
import { termsOf } from './terms.ts';

/** What the person chose, and what was read for it. */
export interface SwapFacts {
  readonly wallet: Pick<WalletState, 'status' | 'account' | 'app' | 'wrongNetwork'>;
  readonly direction: Direction;
  readonly tokens: SwapAssets;
  readonly amount: string | null;
  readonly chosen: VenueId | null;
  readonly holdings: AccountHoldings | null;
  readonly policy: GuardPolicy | null | undefined;
  readonly reading: Reading | null;
  readonly failed: boolean;
}

/** All the page shows, worked out from the facts. */
export interface SwapNow {
  readonly stage: Stage;
  readonly situation: Situation;
  readonly terms: Terms | null;
  readonly offers: readonly Offer[];
  readonly pick: Offer | null;
  /** What can be reviewed and signed. `null` unless the stage is `Ready`. */
  readonly plan: SwapPlan | null;
}

export function swapNow({ wallet, direction, tokens, amount, chosen, holdings, policy, reading, failed }: SwapFacts): SwapNow {
  const terms = reading === null ? null : termsOf(reading, policy);
  const offers = offersOf(reading, terms, policy);
  const pick = pickOf(offers, chosen);
  const units = amount === null ? null : unitsOf(amount, tokens.input.decimals);
  const situation: Situation = { wallet: wallet.status, wrongNetwork: wallet.wrongNetwork, tokens, amount: units, holdings, policy, reading, pick, failed };
  const stage = stageOf(situation);
  const whole = stage === Stage.Ready && wallet.account !== null && amount !== null && pick?.pays != null && terms?.fair != null && terms.floor !== null;
  const plan = whole
    ? {
        account: wallet.account,
        walletName: wallet.app?.name ?? 'your wallet',
        direction,
        ...tokens,
        amount,
        venue: pick.venue,
        pays: pick.pays,
        fair: terms.fair,
        floor: terms.floor,
        limitBps: terms.limitBps,
        balance: (holdings && heldOf(holdings, tokens.input)) ?? '0',
      }
    : null;

  return { stage, situation, terms, offers, pick, plan };
}
