import { useRouter } from 'next/navigation';
import { shortId, transactionHref } from '../chain/index.ts';
import { LinkButton } from '../view/link-button.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { type Attempt, AttemptPhase, EndKind } from './attempt.types.ts';
import { BothPictures } from './both-pictures.tsx';
import { secondsClock } from './clock.ts';
import { money } from './figures.ts';
import { ACTIVITY_HREF } from './links.ts';
import { PanelHead } from './panel-head.tsx';
import { pictureOf } from './plan-picture.ts';
import { PlanSums } from './plan-sums.tsx';
import { afterWords, waitWords } from './sending-words.ts';
import { StepTitle } from './step-title.tsx';
import { COLUMNS, LAST, PANEL, SHEET } from './swap.classes.ts';
import { WayRow } from './way-row.tsx';

interface SendingStepProps {
  readonly attempt: Attempt;
  /** Asks the network once more what became of it. It never sends again. */
  readonly onAsk: () => void;
}

/** The third step, once it is signed: what is done, and what is waited for. Nothing here can send the swap again. */
export function SendingStep({ attempt, onAsk }: SendingStepProps) {
  const { plan, phase, asked, signedAt, end } = attempt;
  const router = useRouter();
  const unknown = end?.kind === EndKind.Unknown;
  const unsure = unknown || phase === AttemptPhase.Asking;
  const { terms, offers } = pictureOf(plan, plan);
  const wait = waitWords(phase, unknown);

  return (
    <div className={COLUMNS}>
      <section className={SHEET} aria-label="The swap">
        <header className="max-md:contents">
          <StepTitle>{unknown ? 'Nobody could tell yet' : 'On its way'}</StepTitle>
          <p className="mt-[2px] mb-0 text-pretty text-ink-2 max-md:hidden">{unknown ? 'Activity keeps it, with its transaction.' : 'You can look at another page. The result will be in Activity.'}</p>
        </header>
        <PlanSums plan={plan} from="Leaves with the ledger" />
        <ol className="m-0 grid list-none gap-0 p-0 max-md:rounded-card max-md:bg-surface-1 max-md:p-2">
          <WayRow state="done" title="Checked against the FX rate" text={`${money(plan.pays)} is above your floor of ${money(plan.floor)}`} />
          <WayRow state="done" title={`Signed in ${plan.walletName}`} text={signedAt === null ? '' : secondsClock(signedAt)} />
          <WayRow state="done" title="Sent to Testnet" text={asked === null ? '' : `Transaction ${shortId(asked.hash)}`} />
          <WayRow state={unknown ? 'unknown' : 'now'} {...wait} />
        </ol>
        <p role="status" className="sr-only">{wait.title}. {wait.text}</p>
        {unsure && asked !== null ? <div className="flex max-md:order-3 max-md:justify-center"><LinkButton href={transactionHref(asked.hash)} icon="open_in_new" kind="text">See it on Stellar Expert</LinkButton></div> : null}
      </section>
      <section className={PANEL} aria-label="What can still happen">
        <PanelHead title="What can still happen" note={unknown ? 'It went through, or it never will. It is not sent again.' : 'The price can move until the ledger closes.'} />
        <BothPictures terms={terms} offers={offers} code={plan.output.code} lit={plan.venue} />
        <p className="m-0 text-lead text-pretty text-ink-2 max-md:order-1 max-md:px-2 max-md:text-body">{afterWords(plan, unknown)}</p>
        <div className={LAST}>
          <PhoneAction>
            <div className="grid gap-2">
              {unknown ? <PlainButton kind="outlined" size="large" icon="refresh" onClick={onAsk}>Ask the network again</PlainButton> : null}
              <PlainButton kind={unknown ? 'text' : 'outlined'} size="large" onClick={() => router.push(ACTIVITY_HREF)}>Open Activity</PlainButton>
            </div>
          </PhoneAction>
        </div>
      </section>
    </div>
  );
}
