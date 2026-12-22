import { useRouter } from 'next/navigation';
import { transactionHref } from '../chain/index.ts';
import { percentOf, venueName } from '../display/index.ts';
import { Chip } from '../view/chip.tsx';
import { Facts } from '../view/facts.tsx';
import { LinkButton } from '../view/link-button.tsx';
import { MainButton } from '../view/main-button.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { BothPictures } from './both-pictures.tsx';
import { endWords, type StoppedEnd, stoppedFacts } from './end-words.ts';
import { exact } from './figures.ts';
import { HashCopy } from './hash-copy.tsx';
import { LateValue } from './late-value.tsx';
import { limitHref } from './links.ts';
import { PanelHead } from './panel-head.tsx';
import { StepTitle } from './step-title.tsx';
import { COLUMNS, LAST, PANEL, PHONE_CARD } from './swap.classes.ts';
import type { SwapPlan } from './swap.types.ts';
import { useAfter } from './use-after.ts';
import { useReceipt } from './use-receipt.ts';
import { WayLink } from './way-link.tsx';
import type { Way } from './ways.ts';

interface StoppedStepProps {
  readonly id: string;
  readonly end: StoppedEnd;
  readonly plan: SwapPlan;
  /** Goes back to the amount, with `way` filled in when one was taken. */
  readonly onBack: (way?: Way) => void;
}

/** The last step of a swap that did not go through: the money is still there, why, and what would go through. */
export function StoppedStep({ id, end, plan, onBack }: StoppedStepProps) {
  const { venue, input, output, direction, amount, limitBps } = plan;
  const router = useRouter();
  const after = useAfter(id, plan);
  const hash = 'hash' in end ? end.hash : null;
  const receipt = useReceipt(hash, plan.account);
  const { tone, icon, chip, text } = endWords(end, plan);
  const ways = after?.ways ?? [];
  const [first] = ways;
  const fee = hash === null ? 'None' : <LateValue value={receipt === null ? null : `${exact(receipt.sent.fee)} XLM`} />;

  return (
    <div className={COLUMNS}>
      <section className="box-border flex min-w-0 flex-col gap-5 rounded-card bg-surface-1 px-6 pt-6 pb-6 max-lg:px-5 max-md:contents" aria-label="Result">
        <div>
          <Chip tone={tone} icon={icon}>{chip}</Chip>
          <StepTitle look="mt-2 mb-0 font-neon text-[2.5rem] leading-[1.2] font-normal text-pretty outline-none max-md:text-title">Nothing was swapped</StepTitle>
          <p className="mt-2 mb-0 text-lead text-pretty text-ink-2">{text}</p>
        </div>
        <div className={`flex flex-col gap-5 max-md:order-2 ${PHONE_CARD}`}>
          <hr className="m-0 h-px border-0 bg-outline-low max-md:hidden" />
          <Facts facts={[...stoppedFacts(end, plan), { name: 'Transaction', value: hash === null ? 'None applied' : <HashCopy hash={hash} /> }, { name: 'Network fee', value: fee }]} />
        </div>
        {hash === null ? null : <div className="-ml-3 flex max-md:order-3 max-md:ml-0 max-md:justify-center"><LinkButton href={transactionHref(hash)} icon="open_in_new" kind="text">See it on Stellar Expert</LinkButton></div>}
        {ways.length === 0 ? null : (
          <div className="grid gap-3 transition-opacity duration-(--anth-change) max-md:order-1 max-md:gap-2 md:mt-auto starting:opacity-0">
            <h3 className="m-0 text-heading font-medium max-md:px-2 max-md:text-lead">Inside your limit now</h3>
            {ways.map((way) => <WayLink key={`${way.amount} ${way.venue}`} way={way} input={input.code} output={output.code} onTake={() => onBack(way)} />)}
          </div>
        )}
      </section>
      <section className={PANEL} aria-label={`What ${venueName(venue)} pays now`}>
        <PanelHead title={`What ${venueName(venue)} pays now`} note={`For ${exact(amount)} ${input.code}. You accept ${percentOf(limitBps)} less than the FX rate.`} />
        <BothPictures terms={after?.terms ?? null} offers={after?.offer == null ? [] : [after.offer]} code={output.code} lit={venue} />
        <div className={`grid gap-2 ${LAST}`}>
          <PhoneAction>
            <MainButton size="large" wide onClick={() => onBack(first)}>{first === undefined ? 'Change the amount' : `Swap ${exact(first.amount)} on ${venueName(first.venue)}`}</MainButton>
          </PhoneAction>
          <div className="grid"><PlainButton onClick={() => router.push(limitHref(direction, amount))}>Change my limit</PlainButton></div>
        </div>
      </section>
    </div>
  );
}
