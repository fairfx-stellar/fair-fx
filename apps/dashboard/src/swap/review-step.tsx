import { TRANSACTION_TIMEOUT_SECONDS } from '@fair-fx/core';
import { shortId } from '../chain/index.ts';
import { Facts } from '../view/facts.tsx';
import { MainButton } from '../view/main-button.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { BothPictures } from './both-pictures.tsx';
import { feeWords } from './fees.ts';
import { money } from './figures.ts';
import { PanelHead } from './panel-head.tsx';
import { pictureOf } from './plan-picture.ts';
import { PlanSums } from './plan-sums.tsx';
import { holdWords, signsWords, underWords } from './review-words.ts';
import { StepTitle } from './step-title.tsx';
import { COLUMNS, LAST, PANEL, PHONE_CARD, SHEET } from './swap.classes.ts';
import type { SwapPlan } from './swap.types.ts';
import { VenueTag } from './venue-tag.tsx';

interface ReviewStepProps {
  readonly plan: SwapPlan;
  /** The floor the step opened with. The FX rate may move it while the person reads. */
  readonly firstFloor: string;
  readonly onSign: () => void;
  readonly onBack: () => void;
}

/** The second step: all that is about to be signed, and what holds it to the limit. */
export function ReviewStep({ plan, firstFloor, onSign, onBack }: ReviewStepProps) {
  const { walletName, venue, output, account, floor } = plan;
  const { terms, offers } = pictureOf(plan, plan);
  const least = `${money(floor)} ${output.code}`;
  const moved = floor === firstFloor ? null : `The FX rate moved while you were here. Your floor was ${money(firstFloor)} ${output.code} and is ${least} now.`;

  return (
    <div className={COLUMNS}>
      <section className={SHEET} aria-label="Review">
        <header className="max-md:contents">
          <StepTitle>Check what you are about to sign</StepTitle>
          <p className="mt-[2px] mb-0 text-ink-2 max-md:hidden">Compare it with what {walletName} shows you</p>
        </header>
        <PlanSums plan={plan} from={`From your ${money(plan.balance)}`} />
        <p role="status" className={`m-0 text-pretty text-warning ${moved === null ? 'sr-only' : 'max-md:px-2'}`}>{moved}</p>
        <div className={`flex flex-col gap-[14px] max-md:order-1 ${PHONE_CARD}`}>
          <Facts facts={[{ name: 'Least it may pay you', value: least, strong: true }]} />
          <hr className="m-0 h-px border-0 bg-outline-low" />
          <Facts
            className="gap-[18px] max-md:gap-[14px]"
            facts={[
              { name: 'Swapped on', value: <VenueTag venue={venue} /> },
              { name: 'What you sign', value: signsWords(plan) },
              { name: 'Paid to', value: `Your wallet, ${shortId(account)}` },
              { name: 'Network', value: 'Stellar Testnet' },
              { name: 'Network fee', value: feeWords(venue) },
              { name: 'You have to sign within', value: `${TRANSACTION_TIMEOUT_SECONDS} seconds` },
            ]}
          />
        </div>
      </section>
      <section className={PANEL} aria-label="How your limit holds">
        <PanelHead title="How your limit holds" note={holdWords(plan)} />
        <BothPictures terms={terms} offers={offers} code={output.code} lit={venue} />
        <p className="m-0 text-lead text-pretty text-ink-2 max-md:order-2 max-md:px-2 max-md:text-body">{underWords(plan)}</p>
        <div className={`grid gap-2 ${LAST}`}>
          <PhoneAction><MainButton size="large" wide icon="edit_square" onClick={onSign}>Sign in {walletName}</MainButton></PhoneAction>
          <div className="grid max-md:hidden"><PlainButton onClick={onBack}>Change the amount</PlainButton></div>
        </div>
      </section>
    </div>
  );
}
