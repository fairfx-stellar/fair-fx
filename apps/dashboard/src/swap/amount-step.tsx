import type { VenueId } from '@fair-fx/core';
import { useRouter } from 'next/navigation';
import { type CSSProperties, useState } from 'react';
import { heldOf } from '../chain/index.ts';
import { DEFAULT_LIMIT_BPS } from '../display/index.ts';
import { Card } from '../view/card.tsx';
import { CardHead } from '../view/card-head.tsx';
import { MainButton } from '../view/main-button.tsx';
import { Notice } from '../view/notice.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import { useWallet } from '../wallet/index.ts';
import { amountOf } from './amount.ts';
import { AmountFacts } from './amount-facts.tsx';
import { balanceWords, floorWords } from './amount-words.ts';
import { Amounts } from './amounts.tsx';
import { BothPictures } from './both-pictures.tsx';
import { LimitFirst } from './limit-first.tsx';
import { LimitLine } from './limit-line.tsx';
import { limitHref } from './links.ts';
import { PanelHead } from './panel-head.tsx';
import { StageAid } from './stage-aid.tsx';
import { noticeOf } from './stage-notice.ts';
import { buttonWords, limitWords, pictureWords } from './stage-words.ts';
import { StepTitle } from './step-title.tsx';
import { COLUMNS, LEFT, PANEL } from './swap.classes.ts';
import { ASK_AGAIN_MS } from './swap.constants.ts';
import type { SwapNow } from './swap-now.ts';
import { Stage } from './swap.types.ts';
import { useKeyRoom } from './use-key-room.ts';
import type { SwapForm } from './use-swap-form.ts';
import { VenueLine } from './venue-line.tsx';
import { VenueList } from './venue-list.tsx';
import { VenueSheet } from './venue-sheet.tsx';

interface AmountStepProps {
  readonly now: SwapNow;
  readonly form: SwapForm;
  /** Whether the person came back to it from a later step. */
  readonly returned: boolean;
  /** Reads everything once more, then opens the review if the swap still stands. */
  readonly onReview: () => Promise<void>;
}

const GOES: readonly Stage[] = [Stage.NoWallet, Stage.NoLimit, Stage.LimitBroken, Stage.Ready];

/** The first step: how much, on which venue, and what that gives against the FX rate and the limit. */
export function AmountStep({ now, form, returned, onReview }: AmountStepProps) {
  const { stage, situation, terms, offers, pick } = now;
  const { tokens, holdings, reading } = situation;
  const { open: openWallet, app } = useWallet();
  const router = useRouter();
  const keys = useKeyRoom();
  const [choosing, setChoosing] = useState(false);
  const notice = noticeOf(stage, situation, app?.name ?? 'your wallet');
  const amount = amountOf(form.typed);
  const asking = amount !== null && reading === null && !situation.failed;
  const toLimit = limitHref(form.direction, amount);
  const venuesNote = reading === null ? (amount === null ? 'Enter an amount to see what each venue pays' : asking ? 'Asking each venue for a quote' : 'The venues did not answer. Asking again.') : `Quotes on Testnet, a new one every ${ASK_AGAIN_MS / 1000} seconds`;
  const pickVenue = (venue: VenueId | null) => form.setVenue(venue);
  const go = (): unknown => {
    if (stage === Stage.NoWallet) {
      return openWallet();
    }

    return stage === Stage.Ready ? onReview() : router.push(toLimit);
  };

  return (
    <>
      <StepTitle look="sr-only" focus={returned}>How much to swap</StepTitle>
      {notice === null ? null : <Notice {...notice} />}
      <div className={COLUMNS}>
        <div className={LEFT}>
          <Amounts
            tokens={tokens}
            typed={form.typed}
            onType={form.setTyped}
            all={holdings === null ? null : amountOf(heldOf(holdings, tokens.input) ?? '0')}
            wrong={stage === Stage.OverBalance}
            balance={balanceWords(stage, situation)}
            pays={pick?.pays ?? null}
            asking={asking}
            floor={floorWords(stage, situation, terms)}
            onTurn={form.turn}
          />
          <Card label="Venue and limit" className={`px-3 py-1 max-md:p-2 ${stage === Stage.NoLimit ? 'md:hidden' : ''}`}>
            <div className="md:hidden"><VenueLine pick={pick} asking={asking} failed={situation.failed} onChange={() => setChoosing(true)} /></div>
            {stage === Stage.NoLimit ? null : <LimitLine {...limitWords(stage, situation, terms?.limitBps ?? situation.policy?.maxShortfallBps ?? DEFAULT_LIMIT_BPS)} href={situation.policy === undefined ? null : toLimit} />}
          </Card>
          <Card className="flex flex-1 flex-col gap-2 px-3 pt-5 pb-3 max-md:hidden">
            <div className="px-3"><CardHead title="Where it is swapped" note={venuesNote} /></div>
            <VenueList asking={asking} offers={offers} code={tokens.output.code} value={pick?.venue ?? null} onPick={pickVenue} />
          </Card>
        </div>
        <section className={PANEL} aria-label="What it does">
          {stage === Stage.NoLimit ? <LimitFirst tokens={tokens} /> : (
            <>
              <PanelHead title="What you get against the FX rate" note={pictureWords(stage, situation, terms)} />
              <BothPictures terms={terms} offers={asking || reading !== null ? offers : []} asking={asking} code={tokens.output.code} lit={pick?.venue ?? null} short={notice !== null} />
              <div className="max-md:hidden"><AmountFacts now={now} amount={amount} /></div>
            </>
          )}
          <div className="md:mt-auto max-md:contents" style={keys === 0 ? undefined : { '--phone-end': `${keys}px` } as CSSProperties}>
            <PhoneAction>
              <div className="grid gap-2">
                <MainButton size="large" wide disabled={!GOES.includes(stage)} icon={stage === Stage.NoWallet ? 'account_balance_wallet' : undefined} busyLabel="Reading the latest rate" onClick={go}>
                  {buttonWords(stage, situation)}
                </MainButton>
                <StageAid stage={stage} tokens={tokens} />
              </div>
            </PhoneAction>
          </div>
        </section>
      </div>
      <VenueSheet open={choosing} asking={asking} offers={offers} code={tokens.output.code} value={pick?.venue ?? null} note={venuesNote} onPick={pickVenue} onClose={() => setChoosing(false)} />
    </>
  );
}
