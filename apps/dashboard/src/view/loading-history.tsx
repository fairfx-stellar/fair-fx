'use client';

import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { FIRST_LADDER, FIRST_PAIR, FIRST_VENUES, formatAmount, venueName } from '../display/index.ts';
import { LoadingFor } from './asked.tsx';
import { Card } from './card.tsx';
import { CardHead } from './card-head.tsx';
import { directionOptions, rangeOptions, sizeOptions } from './choices.ts';
import { Choice } from './choice.tsx';
import { Freshness } from './freshness.tsx';
import { FxLine } from './fx-line.tsx';
import { SUMMARIES, SUMMARY, SummariesTitle } from './history-summary.tsx';
import { LimitChoice } from './limit-choice.tsx';
import { OVER_TIME, OverTimeFoot, OverTimeTitle } from './over-time.tsx';
import { PageFrame } from './page-frame.tsx';
import type { Asked } from './params.ts';
import { SlowNote } from './slow-note.tsx';
import { VenueMark } from './venue-mark.tsx';

/** About where the FX rate stands in a chart over time, in pixels from its top. Its scale comes with the numbers. */
const FX_Y = 59;
/** The lines behind the chart, as shares of the room under the FX rate. */
const GRID = [0.2, 0.4, 0.6, 0.8];

/** The history while its runs are read: the choices, the FX rate unlit, and a card for each venue. */
export function HistoryShapes({ direction, limit, range, size, tokens }: Asked) {
  return (
    <PageFrame
      title="History"
      status={<Freshness tone="loading" words="Reading the runs" />}
      choices={
        <>
          <Choice label="Direction" param="direction" options={directionOptions(FIRST_PAIR)} value={direction} />
          <div className="max-md:hidden"><Choice label="Size of the swap" param="size" options={sizeOptions(FIRST_LADDER, tokens.input)} value={size} menu /></div>
          <Choice label="Range" param="range" options={rangeOptions()} value={range} />
        </>
      }>
      <Card className={OVER_TIME}>
        <CardHead
          title={<OverTimeTitle amount={`${formatAmount(size)} ${tokens.input}`} />}
          note={<span className="max-md:hidden">Asking for every run of the range.<SlowNote /></span>}>
          <div className="max-md:hidden"><LimitChoice limitBps={limit} /></div>
          <div className="md:hidden"><Choice label="Size of the swap" param="size" options={sizeOptions(FIRST_LADDER, tokens.input)} value={size} menu /></div>
        </CardHead>
        <div className="grid gap-2 rounded-box bg-surface-3 p-3 md:hidden" aria-hidden="true">
          <span className="text-caption text-ink-2">Reading the runs</span>
          <div className="flex justify-between">
            {FIRST_VENUES.map((venue) => (
              <span key={venue}>
                <span className="flex items-center gap-1.5 text-[13px]"><VenueMark venue={venue} faded />{venueName(venue)}</span>
                <span className="flex h-[20px] items-center text-ink-2">–</span>
              </span>
            ))}
          </div>
        </div>
        <div className="relative h-[488px] [--left:72px] [--right:16px] @max-[640px]/card:h-[270px] @max-[640px]/card:[--left:60px] @max-[640px]/card:[--right:8px]" aria-hidden="true">
          <span className="absolute left-0 -translate-y-1/2 text-caption font-medium text-ink-2" style={{ top: FX_Y }}>FX rate</span>
          <FxLine lit={false} loading y={FX_Y} className="right-(--right) left-(--left)" />
          {GRID.map((share) => (
            <div key={share} className="absolute right-(--right) left-(--left) h-px bg-grid" style={{ top: `calc(${FX_Y}px + (100% - ${FX_Y + 30}px) * ${share})` }} />
          ))}
        </div>
        <OverTimeFoot limitBps={limit}>Asking for every run of the range.<SlowNote /></OverTimeFoot>
      </Card>
      <div className={SUMMARIES}>
        <SummariesTitle limitBps={limit} />
        {FIRST_VENUES.map((venue) => (
          <Card key={venue} className={SUMMARY}>
            <div className="flex items-center justify-between">
              <h2 className="m-0 flex items-center gap-2 text-lead font-medium">
                <VenueMark venue={venue} faded />
                {venueName(venue)}
              </h2>
              <span className="flex h-[30px] animate-late items-center md:hidden" aria-hidden="true"><Skeleton width={64} /></span>
            </div>
            <div className="grid animate-late gap-3 max-md:gap-2" aria-hidden="true">
              <div className="flex h-[44px] items-center max-md:hidden"><Skeleton shape="title" width={112} /></div>
              <div className="h-[8px] rounded-[4px] bg-surface-3" />
              <div className="flex h-[20px] items-center md:hidden"><Skeleton width={112} /></div>
              <div className="flex h-[20px] items-center justify-between"><Skeleton width={128} /><Skeleton width={96} /></div>
            </div>
          </Card>
        ))}
      </div>
    </PageFrame>
  );
}

export function LoadingHistory() {
  return <LoadingFor page={HistoryShapes} />;
}
