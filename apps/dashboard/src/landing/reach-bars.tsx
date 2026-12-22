'use client';

import { useState } from 'react';
import { formatAmount, percentOf, venueLook, venueName } from '../display/index.ts';
import { limitOptions } from '../view/choices.ts';
import { Segments } from '../view/segments.tsx';
import { VENUE_CLASS } from '../view/venue.constants.ts';
import { VenueMark } from '../view/venue-mark.tsx';
import { reachNote } from './landing-words.ts';
import { PART, ROOM } from './landing.constants.ts';
import { PartHead } from './part-head.tsx';

/** The largest size of each venue inside one limit. `0` when not even the smallest was. */
export interface LimitReach {
  readonly limitBps: number;
  readonly venues: readonly { readonly venue: string; readonly size: string }[];
}

interface ReachBarsProps {
  readonly ladder: readonly string[];
  readonly token: string;
  readonly start: number;
  /** One for each limit a reader can pick. None while there is nothing to judge with. */
  readonly reaches: readonly LimitReach[];
  /** The venues to name in that case, and what stands in the place of their sizes. */
  readonly names: readonly string[];
  readonly blank: string;
}

const ROW = 'grid grid-cols-[150px_minmax(0,1fr)_150px] items-center max-lg:grid-cols-[128px_minmax(0,1fr)_96px] max-md:grid-cols-[1fr_auto] max-md:gap-y-2';
const BARS = 'grid auto-cols-fr grid-flow-col gap-1';

/** A bar for each size, lit as far as the venue stayed inside the limit. All limits come with the page, so a choice shows at once. */
export function ReachBars({ ladder, token, start, reaches, names, blank }: ReachBarsProps) {
  const [limitBps, choose] = useState(start);
  const venues = reaches.find((reach) => reach.limitBps === limitBps)?.venues ?? names.map((venue) => ({ venue, size: undefined }));
  const sizes = venues.flatMap(({ size }) => size ?? []);

  return (
    <section className={`${ROOM} ${PART}`}>
      <PartHead title={`How far before it costs you ${percentOf(limitBps)}`} note={reachNote(sizes, limitBps)}>
        <div className="max-md:grid max-md:w-full"><Segments label="Limit" options={limitOptions()} value={String(limitBps)} onChoose={(limit) => choose(Number(limit))} /></div>
      </PartHead>
      <div className="mt-[40px] grid gap-[28px] rounded-card bg-surface-1 px-6 pt-5 pb-6 max-md:mt-5 max-md:gap-5 max-md:p-4">
        <div className={`${ROW} -mb-2 text-ink-2 tabular-nums max-md:hidden`} aria-hidden="true">
          <span className={`${BARS} col-start-2 text-center max-lg:text-caption`}>{ladder.map((size) => <span key={size}>{formatAmount(size)}</span>)}</span>
        </div>
        {venues.map(({ venue, size }) => (
          <div key={venue} className={ROW}>
            <p className="m-0 flex items-center gap-3 text-[19px] font-medium max-md:text-lead"><VenueMark venue={venue} faded={size === undefined} />{venueName(venue)}</p>
            <div className={`${BARS} max-md:order-1 max-md:col-span-2`} aria-hidden="true">
              {ladder.map((rung) => <span key={rung} className={`h-[44px] rounded-[4px] transition-colors duration-(--anth-change) max-md:h-[28px] ${size !== undefined && Number(rung) <= Number(size) ? VENUE_CLASS[venueLook(venue)].background : 'bg-surface-3'}`} />)}
            </div>
            <p className="m-0 text-right font-neon text-[28px] leading-8 max-lg:text-[24px] max-md:text-[24px]">
              {size === undefined ? <span className="font-sans text-body text-ink-2">{blank}</span> : size === '0' ? 'None' : formatAmount(size)}
              {size === undefined || size === '0' ? null : <span className="sr-only"> {token}</span>}
            </p>
          </div>
        ))}
        <div className="flex justify-between text-caption text-ink-2 md:hidden" aria-hidden="true">
          <span>{formatAmount(ladder[0])} {token}</span>
          <span>{formatAmount(ladder[ladder.length - 1])} {token}</span>
        </div>
      </div>
    </section>
  );
}
