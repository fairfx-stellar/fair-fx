'use client';

import { useRouter } from 'next/navigation';
import { AmountStep } from './amount-step.tsx';
import { cancelAttempt } from './attempt-store.ts';
import { EndKind } from './attempt.types.ts';
import { DoneStep } from './done-step.tsx';
import { isStopped } from './end-words.ts';
import { ACTIVITY_HREF } from './links.ts';
import { ReviewStep } from './review-step.tsx';
import { SendingStep } from './sending-step.tsx';
import { SignDialog } from './sign-dialog.tsx';
import { StoppedStep } from './stopped-step.tsx';
import { SwapFrame } from './swap-frame.tsx';
import { SwapStep } from './swap-steps.tsx';
import { type FirstChoice, useSwapForm } from './use-swap-form.ts';
import { useSteps } from './use-steps.ts';

/** A swap from the amount to its result, on one page: the step that is open follows from what is known of it. */
export function SwapPage({ first }: { first: FirstChoice }) {
  const form = useSwapForm(first);
  const { now, attempt, plan, firstFloor, returned, review, sign, back, askAgain, restart } = useSteps(form);
  const router = useRouter();
  const end = attempt?.end ?? null;
  const close = { title: 'Receipt', leave: 'close', onLeave: () => restart() } as const;
  if (attempt !== null && end?.kind === EndKind.Swapped) {
    return <SwapFrame step={SwapStep.Result} over task={close}><DoneStep end={end} plan={attempt.plan} onAgain={() => restart()} /></SwapFrame>;
  }

  if (attempt !== null && end !== null && isStopped(end)) {
    return <SwapFrame step={SwapStep.Result} task={close}><StoppedStep id={attempt.id} end={end} plan={attempt.plan} onBack={restart} /></SwapFrame>;
  }

  if (attempt !== null && attempt.signedAt !== null) {
    return (
      <SwapFrame step={SwapStep.Sign} task={{ title: end === null ? 'On its way' : 'Not known yet', leave: 'close', onLeave: () => router.push(ACTIVITY_HREF) }}>
        <SendingStep attempt={attempt} onAsk={askAgain} />
      </SwapFrame>
    );
  }

  if (plan === null) {
    return <SwapFrame step={SwapStep.Amount}><AmountStep now={now} form={form} returned={returned} onReview={review} /></SwapFrame>;
  }

  return (
    <SwapFrame step={SwapStep.Review} task={{ title: 'Review', leave: 'back', onLeave: back }}>
      <ReviewStep plan={plan} firstFloor={firstFloor ?? plan.floor} onSign={sign} onBack={back} />
      <SignDialog attempt={attempt} onCancel={cancelAttempt} />
    </SwapFrame>
  );
}
