import { transactionHref } from '../chain/index.ts';
import { venueName } from '../display/index.ts';
import { Icon } from '../view/icon.tsx';
import { VenueMark } from '../view/venue-mark.tsx';
import { byDay, timeWords } from './activity-days.ts';
import { type ActivityEntry, ActivityResult } from './activity.types.ts';
import { gapOf, lineWords, resultLook } from './activity-words.ts';

const TONES = { good: 'text-accent', bad: 'text-danger', quiet: 'text-ink-2' } as const;
const ROW = 'flex min-h-[69px] items-center gap-3 border-0 border-solid border-outline-low text-ink no-underline group-not-first/entry:border-t';

/** One entry on two lines. With a transaction it is a link to it. */
export function ActivityLine({ entry }: { entry: ActivityEntry }) {
  const look = resultLook(entry);
  const line = (
    <>
      <Icon name={look.icon} size={24} className={TONES[look.tone]} />
      <span className="grid min-w-0 flex-1 gap-[2px] py-3">
        <span className="font-medium text-pretty">{lineWords(entry)}</span>
        <span className="flex flex-wrap items-center gap-x-1.5 text-ink-2">
          {look.words}
          {entry.kind === 'limit' ? null : <><span aria-hidden="true">·</span><span className="inline-flex items-center gap-1.5"><VenueMark venue={entry.venue} />{venueName(entry.venue)}</span></>}
        </span>
      </span>
      <span className="grid shrink-0 justify-items-end gap-[2px] self-start py-3 text-[13px] leading-[20px] tabular-nums">
        <span className={entry.result === ActivityResult.BelowLimit ? 'text-danger' : ''}>{gapOf(entry) ?? <>&nbsp;</>}</span>
        <span className="text-ink-2">{timeWords(entry)}</span>
      </span>
    </>
  );

  return entry.hash === undefined
    ? <div className={ROW}>{line}</div>
    : <a href={transactionHref(entry.hash)} target="_blank" rel="noreferrer" className={`${ROW} focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink`}>{line}</a>;
}

/** The entries by day, a card for each, for a screen without room for a table. */
export function ActivityDaysList({ entries, now }: { entries: readonly ActivityEntry[]; now: number }) {
  return byDay(entries, now).map(({ day, entries: own }) => (
    <section key={day} className="grid gap-2">
      <h2 className="m-0 px-2 text-body font-medium text-ink-2">{day}</h2>
      <ul className="m-0 list-none rounded-card bg-surface-1 px-4 py-1">
        {own.map((entry) => <li key={entry.id} className="group/entry"><ActivityLine entry={entry} /></li>)}
      </ul>
    </section>
  ));
}
