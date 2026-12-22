'use client';

import { useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { toast } from '../anthing/components/toast/toast';
import { directionWords, percentOf, swapTokens } from '../display/index.ts';
import { MainButton } from '../view/main-button.tsx';
import { PageFrame } from '../view/page-frame.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { UnlitMessage } from '../view/unlit-message.tsx';
import { useWallet, WalletStatus } from '../wallet/index.ts';
import { blockedWords, wrongsOf } from './form-checks.ts';
import { FormShapes } from './form-shapes.tsx';
import { PAIR, PAIR_CODES, SOROSWAP } from './guard.ts';
import { LetThrough, LetThroughShapes } from './let-through-card.tsx';
import type { LatestRun } from './let-through.ts';
import { firstForm, formOf, termsIn } from './limit-form.ts';
import { LimitFormCard } from './limit-form-card.tsx';
import type { LimitForm, LimitTerms } from './limits.types.ts';
import { ReviewDialog } from './review-dialog.tsx';
import { leaveHref, type SetAsked, swapHref } from './set-address.ts';
import { TestnetNotice } from './testnet-notice.tsx';
import { useLimits } from './use-limits.ts';

/** The page that sets the limit of one direction, or changes it. What was typed stays when a wallet is connected. */
export function SetLimitPage({ asked, run }: { asked: SetAsked; run: Promise<LatestRun | null> }) {
  const router = useRouter();
  const { status, account, wrongNetwork, open } = useWallet();
  const [state, readAgain] = useLimits(account);
  const [typed, setTyped] = useState<LimitForm | null>(null);
  const [review, setReview] = useState<LimitTerms | null>(null);
  const { direction, amount, forSwap } = asked;
  const [words, tokens, decimals] = [directionWords(PAIR_CODES, direction), swapTokens(PAIR_CODES, direction), PAIR.base.decimals];
  const known = state.status === 'read' ? state.limits[direction] : null;
  const form = typed ?? (known === null ? firstForm(amount) : formOf(known, SOROSWAP));
  const wrongs = wrongsOf(form, decimals);
  const blocked = blockedWords(wrongs);
  const terms = termsIn(form, decimals, SOROSWAP);
  // The picture keeps the last limit that could be read while another one is typed.
  const [drawn, setDrawn] = useState(terms);
  if (terms !== null && blocked === null && JSON.stringify(terms) !== JSON.stringify(drawn)) {
    setDrawn(terms);
  }

  const reading = status === WalletStatus.Starting || (account !== null && state.status === 'reading');
  const leave = () => router.push(leaveHref(asked));
  const done = ({ limitBps }: LimitTerms) => {
    toast(`Your ${words} limit is now ${percentOf(limitBps)}.`, forSwap ? undefined : { label: 'Swap now', run: () => router.push(swapHref({ direction, amount: null })) });
    leave();
  };

  const label = reading ? 'Reading your limit' : (blocked ?? (wrongNetwork ? 'Waiting for Testnet' : 'Review and sign'));

  if (account !== null && state.status === 'failed') {
    return (
      <PageFrame title={`${words} limit`} status={null} task={{ title: `${words} limit`, leave: 'back', onLeave: leave }}>
        <UnlitMessage title="Your limit could not be read" text="Testnet did not answer, so a new limit cannot be set now either. The one you have stays in the contract.">
          <MainButton size="large" icon="refresh" onClick={readAgain}>Try again</MainButton>
        </UnlitMessage>
      </PageFrame>
    );
  }

  return (
    <PageFrame title={`${words} limit`} status={<p className="m-0 text-ink-2 max-md:hidden">You sign it once, and it holds for every swap this way</p>} task={{ title: `${words} limit`, leave: 'back', onLeave: leave }}>
      <TestnetNotice />
      {/* On a phone the parts of both cards are one column: a negative order puts them before the button. */}
      <div className="grid grid-cols-[minmax(0,688fr)_minmax(0,600fr)] gap-4 max-md:flex max-md:flex-1 max-md:flex-col max-md:gap-3">
        {reading ? <FormShapes /> : <LimitFormCard form={form} wrongs={wrongs} tokens={tokens} decimals={decimals} onChange={(change) => setTyped({ ...form, ...change })} />}
        <section aria-label="What it does" className="flex flex-col rounded-card bg-surface-1 px-6 pt-5 pb-6 max-md:contents">
          <div className="max-md:-order-4 max-md:rounded-card max-md:bg-surface-1 max-md:p-4">
            <h2 className="m-0 text-heading font-medium max-md:text-lead">What it would let through now</h2>
            {reading || drawn === null ? <LetThroughShapes /> : <Suspense fallback={<LetThroughShapes />}><LetThrough run={run} terms={drawn} token={tokens.input} /></Suspense>}
          </div>
          <div className="mt-auto pt-5 max-md:contents">
            <PhoneAction>
              <div className="grid gap-4">
                {status === WalletStatus.None
                  ? <MainButton size="large" icon="account_balance_wallet" onClick={open}>Connect wallet</MainButton>
                  : <MainButton size="large" disabled={reading || blocked !== null || wrongNetwork} onClick={() => setReview(terms)}>{label}</MainButton>}
                <div className="grid justify-items-center max-md:hidden"><PlainButton onClick={leave}>Cancel</PlainButton></div>
              </div>
            </PhoneAction>
          </div>
        </section>
      </div>
      <ReviewDialog account={account} direction={direction} terms={review} onClose={() => setReview(null)} onSet={done} />
    </PageFrame>
  );
}
