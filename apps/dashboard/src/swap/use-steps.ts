import { useEffect, useRef, useState } from 'react';
import { toast } from '../anthing/components/toast/toast';
import { useWallet, WalletStatus } from '../wallet/index.ts';
import { cancelAttempt, clearAttempt, lookAgain, startAttempt, useAttempt } from './attempt-store.ts';
import { type Attempt, EndKind, UnsignedCause } from './attempt.types.ts';
import { unsignedWords } from './end-words.ts';
import type { SwapNow } from './swap-now.ts';
import type { SwapPlan } from './swap.types.ts';
import type { SwapForm } from './use-swap-form.ts';
import { useSwapNow } from './use-swap-now.ts';
import { useSwapTools } from './use-swap-tools.ts';
import type { Way } from './ways.ts';
import { amountOf } from './amount.ts';

export interface Steps {
  readonly now: SwapNow;
  readonly attempt: Attempt | null;
  /** The swap that is reviewed, `null` while there is none. */
  readonly plan: SwapPlan | null;
  /** The floor the review opened with. */
  readonly firstFloor: string | null;
  /** Whether a review was opened before, so that the first step is come back to. */
  readonly returned: boolean;
  readonly review: () => Promise<void>;
  readonly sign: () => void;
  readonly back: () => void;
  readonly askAgain: () => void;
  readonly restart: (way?: Way) => void;
}

/** The swap to sign is still the one that was shown. */
const SIGNS_AGAIN: readonly UnsignedCause[] = [UnsignedCause.Refused, UnsignedCause.Canceled, UnsignedCause.TimedOut];

/** Leads from the amount through the review to the end of a swap, one at a time. */
export function useSteps(form: SwapForm): Steps {
  const { direction, typed, venue, setVenue, fill } = form;
  const [firstFloor, setFirstFloor] = useState<string | null>(null);
  const [returned, setReturned] = useState(false);
  const attempt = useAttempt();
  const { status } = useWallet();
  const toolsFor = useSwapTools();
  const { refresh, ...now } = useSwapNow({ direction, amount: amountOf(typed), venue }, attempt === null);
  const reviewed = firstFloor !== null && now.plan?.venue === venue ? now.plan : null;

  const sign = () => {
    const tools = reviewed === null ? null : toolsFor(reviewed.account);
    if (reviewed !== null && tools !== null) {
      startAttempt(reviewed, tools);
    }
  };

  /** For the message that offers to sign again: it signs what the review shows by then, and nothing without one. */
  const signShown = useRef(sign);
  useEffect(() => {
    signShown.current = sign;
  });

  const review = async () => {
    const fresh = await refresh();
    if (fresh?.plan == null) {
      toast(fresh === null ? 'Testnet did not answer. Try again in a moment.' : 'The swap changed. Look at it again.');

      return;
    }

    setVenue(fresh.plan.venue);
    setFirstFloor(fresh.plan.floor);
    setReturned(true);
  };

  // A swap that cannot be signed any more is not left on the review: the first step says why.
  const lost = firstFloor !== null && attempt === null && reviewed === null;
  useEffect(() => {
    if (lost) {
      setFirstFloor(null);
      toast('The swap changed while you looked at it. Check it again.');
    }
  }, [lost]);

  const end = attempt?.end;
  useEffect(() => {
    if (attempt === null || end?.kind !== EndKind.Unsigned) {
      return;
    }

    clearAttempt();
    toast(unsignedWords(end.cause, attempt.plan), SIGNS_AGAIN.includes(end.cause) ? { label: 'Try again', run: () => signShown.current() } : undefined);
    if (end.cause === UnsignedCause.WalletChanged) {
      setFirstFloor(null);
    }
  }, [attempt, end]);

  // A swap that is not signed yet is called back with the page. A signed one goes on, and one that ended is over.
  useEffect(
    () => () => {
      signShown.current = () => undefined;
      cancelAttempt();
      clearAttempt();
    },
    [],
  );

  return {
    now,
    attempt,
    plan: attempt?.plan ?? reviewed,
    firstFloor: status === WalletStatus.Connected ? firstFloor : null,
    returned,
    review,
    sign,
    back: () => setFirstFloor(null),
    askAgain: () => {
      const tools = attempt === null ? null : toolsFor(attempt.plan.account);
      if (tools !== null) {
        lookAgain(tools);
      }
    },
    restart: (way) => {
      clearAttempt();
      setFirstFloor(null);
      if (way !== undefined) {
        fill({ direction, typed: way.amount, venue: way.venue });
      }
    },
  };
}
