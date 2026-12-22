import { GuardRefusal } from '@fair-fx/core';
import { heldOf, NATIVE } from '../chain/index.ts';
import { WalletStatus } from '../wallet/index.ts';
import { amountOf, unitsOf } from './amount.ts';
import { OfferState, type Situation, Stage } from './swap.types.ts';

/** What a refusal of the guard to give a floor means for the page. One without an entry is about the limit itself. */
const REFUSED: Partial<Record<GuardRefusal, Stage>> = {
  [GuardRefusal.NoPolicy]: Stage.NoLimit,
  // Over the most of the limit is told before the guard is asked, so here the amount is too small to price.
  [GuardRefusal.AmountOutOfRange]: Stage.TooSmall,
  [GuardRefusal.MarketClosed]: Stage.MarketClosed,
  [GuardRefusal.OracleStale]: Stage.NoRate,
  [GuardRefusal.OracleMissing]: Stage.NoRate,
  [GuardRefusal.OracleInvalid]: Stage.NoRate,
};

/** What the account lacks for any swap, `null` when it has what it takes or is not read yet. */
export function lackOf({ holdings, tokens }: Situation): Stage | null {
  if (holdings === null) {
    return null;
  }

  if (!holdings.funded) {
    return Stage.NoAccount;
  }

  if (heldOf(holdings, tokens.input) === null) {
    return Stage.NoPaidToken;
  }

  if (heldOf(holdings, tokens.output) === null) {
    return Stage.NoGotToken;
  }

  return amountOf(holdings.amounts[NATIVE] ?? '0') === null ? Stage.NoFee : null;
}

/** What is wrong with the amount, against the balance and the most of the limit. */
export function amountStage({ amount, holdings, policy, tokens: { input } }: Situation): Stage | null {
  if (amount === null) {
    return Stage.NoAmount;
  }

  if (holdings !== null && amount > unitsOf(heldOf(holdings, input) ?? '0', input.decimals)) {
    return Stage.OverBalance;
  }

  return policy !== null && policy !== undefined && amount > policy.maxAmountIn ? Stage.OverMost : null;
}

/** What the answers of the guard and the venues say. */
export function answerStage({ holdings, policy, reading, pick, failed }: Situation): Stage {
  if (holdings === null || policy === undefined || reading === null || reading.floor === null) {
    return failed ? Stage.NoAnswer : Stage.Reading;
  }

  if ('refusal' in reading.floor) {
    return REFUSED[reading.floor.refusal] ?? Stage.LimitBroken;
  }

  switch (pick?.state) {
    case OfferState.Good:
      return Stage.Ready;
    case OfferState.UnderFloor:
      return Stage.UnderFloor;
    case OfferState.Unjudged:
      return Stage.NoRate;
    default:
      return Stage.NoVenue;
  }
}

/** Where the person stands. The first thing in the way counts, from the wallet to the venue. */
export function stageOf(now: Situation): Stage {
  if (now.wallet !== WalletStatus.Connected) {
    return now.wallet === WalletStatus.None ? Stage.NoWallet : Stage.Reading;
  }

  if (now.wrongNetwork) {
    return Stage.WrongNetwork;
  }

  const lack = lackOf(now);
  if (lack !== null) {
    return lack;
  }

  if (now.policy === null) {
    return Stage.NoLimit;
  }

  if (now.policy?.maxAmountIn === 0n) {
    return Stage.Paused;
  }

  return amountStage(now) ?? answerStage(now);
}
