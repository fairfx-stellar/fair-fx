import type { CSSProperties } from 'react';
import { countWords, percentOf, shortShortfall, venueLook, venueName } from '../display/index.ts';
import type { VenueSummary } from '../history/index.ts';
import { Card } from './card.tsx';
import { NUMBERS } from './motion.constants.ts';
import { shareWords } from './share-words.ts';
import { VenueMark } from './venue-mark.tsx';
import { VENUE_CLASS } from './venue.constants.ts';

/** A card for each venue, side by side. A phone has them in one card, with a line between them. */
export const SUMMARIES = 'grid auto-cols-fr grid-flow-col gap-4 max-lg:grid-flow-row max-md:gap-0 max-md:rounded-card max-md:bg-surface-1 max-md:px-4 max-md:pt-4';
export const SUMMARY = 'flex flex-col gap-3 px-5 py-[20px] max-md:gap-2 max-md:rounded-none max-md:border-0 max-md:border-solid max-md:border-outline-low max-md:bg-transparent max-md:px-0 max-md:py-4 max-md:not-last:border-b';

/** What the shares of the card of a phone are shares of. */
export function SummariesTitle({ limitBps }: { limitBps: number }) {
  return <h2 className="m-0 text-lead font-medium md:hidden">How often each venue was inside {percentOf(limitBps)}</h2>;
}

/** How one venue did over the range, from every run: how often inside the limit, the middle run and the worst. */
export function HistorySummary({ summary, limitBps }: { summary: VenueSummary; limitBps: number }) {
  const { venue, within, judged, unquoted, median, worst } = summary;
  const runs = judged === 0 ? 'No run judged' : `${within.toLocaleString('en-US')} of ${countWords(judged, 'run')}`;

  return (
    <Card label={venueName(venue)} className={SUMMARY}>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="m-0 flex items-center gap-2 text-lead font-medium">
          <VenueMark venue={venue} />
          {venueName(venue)}
        </h2>
        <span className={`text-ink-2 tabular-nums ${judged === 0 ? '' : 'max-md:hidden'}`}>{runs}</span>
        {judged === 0 ? null : <span className={`font-neon text-[24px] leading-[1.25] md:hidden ${NUMBERS}`} aria-hidden="true">{shareWords(within, judged)}</span>}
      </div>
      {judged === 0 ? null : (
        <div className={`grid gap-3 max-md:gap-2 ${NUMBERS}`}>
          <p className="m-0 flex items-baseline gap-3 text-ink-2 max-md:sr-only">
            <span className="font-neon text-figure text-ink">{shareWords(within, judged)}</span>
            inside {percentOf(limitBps)}
          </p>
          <div className="h-[8px] overflow-hidden rounded-[4px] bg-surface-3">
            <div className={`h-full w-(--share) rounded-[4px] transition-[width] duration-(--fx-draw) ease-settle starting:w-0 ${VENUE_CLASS[venueLook(venue)].background}`} style={{ '--share': `${(within / judged) * 100}%` } as CSSProperties} />
          </div>
          <p className="m-0 text-ink-2 tabular-nums md:hidden">{runs}</p>
          <p className="m-0 flex flex-wrap justify-between gap-x-3 text-ink-2 tabular-nums">
            <span>Middle run {shortShortfall(median ?? 0)}</span>
            <span>Worst {shortShortfall(worst ?? 0)}</span>
          </p>
        </div>
      )}
      {unquoted === 0 ? null : <p className="m-0 text-caption text-ink-2">No quote in {countWords(unquoted, 'run')}</p>}
    </Card>
  );
}
