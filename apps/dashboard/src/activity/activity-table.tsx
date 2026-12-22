import { shortId, transactionHref } from '../chain/index.ts';
import { venueName } from '../display/index.ts';
import { Chip } from '../view/chip.tsx';
import { Icon } from '../view/icon.tsx';
import { VenueMark } from '../view/venue-mark.tsx';
import { whenWords } from './activity-days.ts';
import { type ActivityEntry, ActivityResult } from './activity.types.ts';
import { gapOf, limitWords, noTransactionWords, resultLook, swapSides } from './activity-words.ts';

const HEAD = 'h-[48px] p-0 pr-4 text-left text-caption font-normal text-ink-2 last:pr-0';
const CELL = 'h-[70px] border-0 border-t border-solid border-outline-low p-0 pr-4 last:pr-0';

/** What was done: a swap from one amount to the other, or a limit in words. */
export function WhatCell({ entry }: { entry: ActivityEntry }) {
  if (entry.kind === 'limit') {
    return <span className="font-medium">{limitWords(entry)}</span>;
  }

  const [paid, received] = swapSides(entry);

  return (
    <span className="flex flex-wrap items-center gap-x-[10px]">
      <span className="font-medium">{paid}</span>
      <Icon name="arrow_forward" size={18} className="text-ink-2" />
      <span className="sr-only">to</span>
      <span className={entry.received === undefined ? 'text-ink-2' : ''}>{received}</span>
    </span>
  );
}

/** Every entry on a line of its own, for a screen with room for its columns. */
export function ActivityTable({ entries }: { entries: readonly ActivityEntry[] }) {
  return (
    <table className="w-full border-separate border-spacing-0 tabular-nums">
      <caption className="sr-only">Your swaps and limits, the newest first. Times are in UTC.</caption>
      <thead>
        <tr>
          <th scope="col" className={`${HEAD} w-[170px]`}>When</th>
          <th scope="col" className={HEAD}>What</th>
          <th scope="col" className={`${HEAD} w-[150px]`}>Venue</th>
          <th scope="col" className={`${HEAD} w-[190px]`}>Result</th>
          <th scope="col" className={`${HEAD} w-[150px] text-right!`}>Against FX rate</th>
          <th scope="col" className={`${HEAD} w-[130px] text-right!`}>Transaction</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const look = resultLook(entry);

          return (
            <tr key={entry.id}>
              <td className={`${CELL} whitespace-nowrap text-ink-2`}>{whenWords(entry)}</td>
              <td className={CELL}><WhatCell entry={entry} /></td>
              <td className={CELL}>
                {entry.kind === 'limit' ? <span className="text-ink-2">fx_guard</span> : <span className="flex items-center gap-[10px]"><VenueMark venue={entry.venue} />{venueName(entry.venue)}</span>}
              </td>
              <td className={CELL}><Chip tone={look.tone} icon={look.icon}>{look.words}</Chip></td>
              <td className={`${CELL} text-right whitespace-nowrap ${entry.result === ActivityResult.BelowLimit ? 'text-danger' : ''}`}>{gapOf(entry)}</td>
              <td className={`${CELL} text-right whitespace-nowrap`}>
                {entry.hash === undefined
                  ? <span className="text-ink-2">{noTransactionWords(entry)}</span>
                  : <a href={transactionHref(entry.hash)} target="_blank" rel="noreferrer" aria-label={`Transaction ${shortId(entry.hash)} on Stellar Expert`} className="rounded-chip text-ink underline decoration-outline underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-ink">{shortId(entry.hash)}</a>}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
