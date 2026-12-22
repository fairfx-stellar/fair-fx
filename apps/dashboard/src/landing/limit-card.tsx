import { clockTime, DEFAULT_LIMIT_BPS, FIRST_PAIR, formatAmount, formatPaid, percentOf, venueName } from '../display/index.ts';
import { Card } from '../view/card.tsx';
import { Chip } from '../view/chip.tsx';
import type { LimitExample } from './limit-example.ts';
import { LimitPicture } from './limit-picture.tsx';

const { base, quote: received } = FIRST_PAIR;

/** One quote of the latest run, held to a limit of 1%: what the contract would do with it, and what leaves the wallet. */
export function LimitCard({ example, state }: { example: LimitExample | undefined; state: 'measured' | 'loading' | 'failed' }) {
  const limit = percentOf(DEFAULT_LIMIT_BPS);
  const none = state === 'loading' ? 'Reading the latest quotes' : state === 'failed' ? 'No quote to show: the FairFX API does not answer' : 'No quote to show: there is no recent FX rate';

  return (
    <Card className="p-6 max-md:p-4">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 max-md:flex-col-reverse max-md:items-start">
        <div>
          <h3 className="m-0 text-heading font-medium max-md:text-lead">{example === undefined ? `With a limit of ${limit}` : `${formatAmount(example.rate.amount)} ${base.code} on ${venueName(example.quote.venue)}`}</h3>
          <p className="m-0 text-ink-2">{example === undefined ? none : `The quote of ${clockTime(example.rate.run_time)}, with a limit of ${limit}`}</p>
        </div>
        {example === undefined ? null : example.stopped ? <Chip tone="bad" icon="block">Stopped by your limit</Chip> : <Chip tone="good" icon="check_circle">Inside your limit</Chip>}
      </header>
      <div className="mt-5"><LimitPicture example={example} loading={state === 'loading'} /></div>
      <p className="mt-5 mb-0 flex justify-between gap-4 border-0 border-t border-solid border-outline-low pt-4 font-medium">
        <span>{example === undefined ? 'Taken from your wallet when a swap is undone' : example.stopped ? 'Taken from your wallet' : 'You get'}</span>
        <span className="whitespace-nowrap tabular-nums">{example === undefined || example.stopped ? `0 ${base.code}` : `${formatPaid(example.quote.amount_out)} ${received.code}`}</span>
      </p>
    </Card>
  );
}
