import { heldOf, transactionHref } from '../chain/index.ts';
import { Chip } from '../view/chip.tsx';
import { Facts } from '../view/facts.tsx';
import { LinkButton } from '../view/link-button.tsx';
import { MainButton } from '../view/main-button.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import type { SwappedEnd } from './attempt.types.ts';
import { BothPictures } from './both-pictures.tsx';
import { secondsClock } from './clock.ts';
import { doneWords, movedWords } from './done-words.ts';
import { exact, grouped, money } from './figures.ts';
import { HashCopy } from './hash-copy.tsx';
import { LateValue } from './late-value.tsx';
import { PanelHead } from './panel-head.tsx';
import { pictureOf } from './plan-picture.ts';
import { StepTitle } from './step-title.tsx';
import { COLUMNS, LAST, PANEL, PHONE_CARD } from './swap.classes.ts';
import type { SwapPlan } from './swap.types.ts';
import { useReceipt } from './use-receipt.ts';
import { VenueTag } from './venue-tag.tsx';

/** The last step of a swap that went through: what came back, and what the network keeps of it. */
export function DoneStep({ end, plan, onAgain }: { end: SwappedEnd; plan: SwapPlan; onAgain: () => void }) {
  const { venue, input, output, account } = plan;
  const receipt = useReceipt(end.hash, account);
  const { terms, offers } = pictureOf(plan, { pays: end.received ?? plan.pays, fair: end.fair, floor: end.floor });
  const held = (token: typeof input) => (receipt === null ? null : money(heldOf(receipt.holdings, token) ?? '0'));

  return (
    <div className={COLUMNS}>
      <section className="box-border flex min-w-0 flex-col items-start gap-5 rounded-card bg-surface-1 px-6 pt-6 pb-6 max-lg:px-5 max-md:contents" aria-label="Result">
        <div className="@container w-full max-md:px-0">
          <Chip tone="good" icon="check_circle">Swapped</Chip>
          <StepTitle look="sr-only">{end.received === null ? 'Swapped' : `Swapped, ${money(end.received)} ${output.code} reached your wallet`}</StepTitle>
          {end.received === null ? null : (
            <p className="mt-2 mb-0 flex items-baseline gap-3 font-neon whitespace-nowrap" aria-hidden="true">
              <span className="text-[length:min(4rem,15cqi)] leading-[1.15] tabular-nums text-shadow-[0_0_4px_#b8ff2e80,0_0_18px_#b8ff2e80] max-md:text-[length:min(3.25rem,15cqi)]">{money(end.received)}</span>
              <span className="text-title text-ink-2 max-md:text-[22px]">{output.code}</span>
            </p>
          )}
          <p className="mt-2 mb-0 text-lead text-pretty text-ink-2">{doneWords(end, plan)}</p>
        </div>
        <div className={`flex w-full flex-col gap-5 max-md:order-1 max-md:box-border max-md:gap-[14px] ${PHONE_CARD}`}>
          <hr className="m-0 h-px border-0 bg-outline-low max-md:hidden" />
          <Facts
            className="gap-[18px] max-md:gap-[14px]"
            facts={[
              { name: 'Your floor was', value: `${money(end.floor)} ${output.code}` },
              { name: 'Swapped on', value: <VenueTag venue={venue} /> },
              { name: 'Ledger', value: <LateValue value={receipt === null ? null : grouped(String(receipt.sent.ledger))} /> },
              { name: 'Closed at', value: <LateValue value={receipt === null ? null : secondsClock(receipt.sent.closedAt)} /> },
              { name: 'Transaction', value: <HashCopy hash={end.hash} /> },
              { name: 'Network fee', value: <LateValue value={receipt === null ? null : `${exact(receipt.sent.fee)} XLM`} /> },
            ]}
          />
        </div>
        <div className="-ml-3 md:mt-auto max-md:hidden"><LinkButton href={transactionHref(end.hash)} icon="open_in_new" kind="text">See it on Stellar Expert</LinkButton></div>
      </section>
      <section className={PANEL} aria-label="Where it landed">
        <PanelHead title="Where it landed" note={movedWords(end, plan)} />
        <BothPictures terms={terms} offers={offers} code={output.code} lit={venue} />
        <div className={`flex flex-col gap-[14px] max-md:order-2 ${PHONE_CARD}`}>
          <hr className="m-0 h-px border-0 bg-outline-low max-md:hidden" />
          <Facts facts={[{ name: `${input.code} left`, value: <LateValue value={held(input)} /> }, { name: `${output.code} now`, value: <LateValue value={held(output)} />, strong: true }]} />
        </div>
        <div className="max-md:order-3 md:hidden"><LinkButton href={transactionHref(end.hash)} icon="open_in_new" kind="text">See it on Stellar Expert</LinkButton></div>
        <div className={LAST}><PhoneAction><MainButton size="large" wide onClick={onAgain}>Swap again</MainButton></PhoneAction></div>
      </section>
    </div>
  );
}
