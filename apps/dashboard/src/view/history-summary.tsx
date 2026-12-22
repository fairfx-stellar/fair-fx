import type { CSSProperties } from 'react';
import { countWords, percentOf, shortShortfall, venueLook, venueName } from '../display/index.ts';
import type { VenueSummary } from '../history/index.ts';
import { Card } from './card.tsx';
import { NUMBERS } from './motion.constants.ts';
import { shareWords } from './share-words.ts';
import { VenueMark } from './venue-mark.tsx';
import { VENUE_CLASS } from './venue.constants.ts';

/** How one venue did over the range, from every run: how often inside the limit, the middle run and the worst. */
export function HistorySummary({ summary, limitBps }: { summary: VenueSummary; limitBps: number }) {
  const { venue, within, judged, unquoted, median, worst } = summary;

  return (
    <Card label={venueName(venue)} className="flex flex-col gap-3 px-5 py-[20px]">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="m-0 flex items-center gap-2 text-lead font-medium">
          <VenueMark venue={venue} />
          {venueName(venue)}
        </h2>
        <span className="text-ink-2 tabular-nums">{judged === 0 ? 'No run judged' : `${within.toLocaleString('en-US')} of ${countWords(judged, 'run')}`}</span>
      </div>
      {judged === 0 ? null : (
        <div className={`grid gap-3 ${NUMBERS}`}>
          <p className="m-0 flex items-baseline gap-3 text-ink-2">
            <span className="font-neon text-figure text-ink">{shareWords(within, judged)}</span>
            inside {percentOf(limitBps)}
          </p>
          <div className="h-[8px] overflow-hidden rounded-[4px] bg-surface-3">
            <div className={`h-full w-(--share) rounded-[4px] transition-[width] duration-(--fx-draw) ease-settle starting:w-0 ${VENUE_CLASS[venueLook(venue)].background}`} style={{ '--share': `${(within / judged) * 100}%` } as CSSProperties} />
          </div>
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
