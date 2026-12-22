'use client';

import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { FIRST_LADDER, FIRST_PAIR, FIRST_VENUES, formatAmount, venueName } from '../display/index.ts';
import { LoadingFor } from './asked.tsx';
import { Card } from './card.tsx';
import { CardHead } from './card-head.tsx';
import { directionOptions, sizeOptions } from './choices.ts';
import { Choice } from './choice.tsx';
import { Freshness } from './freshness.tsx';
import { FxLine } from './fx-line.tsx';
import { LimitChoice } from './limit-choice.tsx';
import { END_Y, FX_Y } from './one-size.tsx';
import { PageFrame } from './page-frame.tsx';
import type { Asked } from './params.ts';
import { SlowNote } from './slow-note.tsx';
import { UnlitChart } from './unlit-chart.tsx';
import { VenueMark } from './venue-mark.tsx';

/** The overview while its numbers are read: all it can say without them, the choices in the address too, and its lines unlit. */
export function OverviewShapes({ direction, limit, size, tokens: { input } }: Asked) {
  return (
    <PageFrame
      title="Overview"
      status={<Freshness tone="loading" words="Reading the latest run" />}
      choices={<Choice label="Direction" param="direction" options={directionOptions(FIRST_PAIR)} value={direction} />}>
      <Card label="The most you get" className="px-6 py-5">
        <div className="grid grid-cols-[430px_minmax(0,1fr)] items-center gap-x-[40px] gap-y-5 @max-[960px]/card:grid-cols-1">
          <div>
            <p className="m-0 text-lead text-ink-2">{formatAmount(size)} {input} gets you at most</p>
            <div className="animate-late" aria-hidden="true">
              <div className="mt-3 mb-2 overflow-hidden rounded-box">
                <Skeleton shape="title" width="min(300px, 100%)" height={56} />
              </div>
              <Skeleton width={220} />
            </div>
          </div>
          <div className="relative min-w-0 pl-[92px] @max-[960px]/card:pl-0" style={{ height: END_Y }}>
            <p className="absolute left-0 m-0 text-caption font-medium text-ink-2 @max-[960px]/card:hidden" style={{ top: FX_Y - 8 }}>FX rate</p>
            <div className="grid grid-cols-3">
              {FIRST_VENUES.map((venue) => (
                <div key={venue} className="min-w-0 pl-[20px] @max-[960px]/card:pl-3">
                  <p className="m-0 flex items-center gap-2 font-medium">
                    <VenueMark venue={venue} faded />
                    {venueName(venue)}
                  </p>
                  <div className="animate-late" aria-hidden="true">
                    <Skeleton width="min(96px, 90%)" />
                    <Skeleton width={64} />
                  </div>
                </div>
              ))}
            </div>
            <FxLine lit={false} loading y={FX_Y} className="right-0 left-[92px] @max-[960px]/card:left-0" />
          </div>
        </div>
      </Card>
      <Card className="flex flex-1 flex-col gap-3 px-6 pt-[20px] pb-5">
        <CardHead title="The larger the swap, the less you get" note={<>Asking for the latest run.<SlowNote /></>}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden @max-[760px]/card:inline">
              <Choice label="Size of the swap" param="size" options={sizeOptions(FIRST_LADDER, input)} value={size} menu />
            </span>
            <LimitChoice limitBps={limit} />
          </div>
        </CardHead>
        <UnlitChart ladder={FIRST_LADDER} size={size} />
      </Card>
    </PageFrame>
  );
}

export function LoadingOverview() {
  return <LoadingFor page={OverviewShapes} />;
}
