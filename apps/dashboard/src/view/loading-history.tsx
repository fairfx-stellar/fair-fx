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
import { LimitChoice } from './limit-choice.tsx';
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
          <Choice label="Size of the swap" param="size" options={sizeOptions(FIRST_LADDER, tokens.input)} value={size} menu />
          <Choice label="Range" param="range" options={rangeOptions()} value={range} />
        </>
      }>
      <Card className="flex flex-col gap-4 px-6 pt-[20px] pb-4">
        <CardHead title={`Each venue against the FX rate, for ${formatAmount(size)} ${tokens.input}`} note={<>Asking for every run of the range.<SlowNote /></>}>
          <LimitChoice limitBps={limit} />
        </CardHead>
        <div className="relative h-[488px] [--left:72px] [--right:16px] @max-[640px]/card:h-[340px] @max-[640px]/card:[--left:60px] @max-[640px]/card:[--right:4px]" aria-hidden="true">
          <span className="absolute left-0 -translate-y-1/2 text-caption font-medium text-ink-2" style={{ top: FX_Y }}>FX rate</span>
          <FxLine lit={false} loading y={FX_Y} className="right-(--right) left-(--left)" />
          {GRID.map((share) => (
            <div key={share} className="absolute right-(--right) left-(--left) h-px bg-grid" style={{ top: `calc(${FX_Y}px + (100% - ${FX_Y + 30}px) * ${share})` }} />
          ))}
        </div>
      </Card>
      <div className="grid auto-cols-fr grid-flow-col gap-4 max-lg:grid-flow-row">
        {FIRST_VENUES.map((venue) => (
          <Card key={venue} className="flex flex-col gap-3 px-5 py-[20px]">
            <h2 className="m-0 flex items-center gap-2 text-lead font-medium">
              <VenueMark venue={venue} faded />
              {venueName(venue)}
            </h2>
            <div className="grid animate-late gap-3" aria-hidden="true">
              <div className="flex h-[44px] items-center"><Skeleton shape="title" width={112} /></div>
              <div className="h-[8px] rounded-[4px] bg-surface-3" />
              <div className="flex justify-between"><Skeleton width={128} /><Skeleton width={96} /></div>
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
