'use client';

import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { FIRST_LADDER, FIRST_PAIR, FIRST_VENUES, formatAmount, venueName } from '../display/index.ts';
import { ANSWER, ANSWER_PARTS, ANSWER_PICTURE } from './answer.constants.ts';
import { LoadingFor } from './asked.tsx';
import { Card } from './card.tsx';
import { CardHead } from './card-head.tsx';
import { directionOptions } from './choices.ts';
import { Choice } from './choice.tsx';
import { Freshness } from './freshness.tsx';
import { FxLine } from './fx-line.tsx';
import { LimitChoice } from './limit-choice.tsx';
import { END_Y, FX_Y, SCALE, SCALE_WORDS } from './one-size.tsx';
import { PageFrame } from './page-frame.tsx';
import type { Asked } from './params.ts';
import { SizeKey } from './size-key.tsx';
import { SlowNote } from './slow-note.tsx';
import { SwapLink } from './swap-link.tsx';
import { UnlitChart } from './unlit-chart.tsx';
import { VenueMark } from './venue-mark.tsx';

/** The overview while its numbers are read: all it can say without them, the choices in the address too, and its lines unlit. */
export function OverviewShapes({ direction, limit, size, tokens: { input } }: Asked) {
  return (
    <PageFrame
      title="Overview"
      status={<Freshness tone="loading" words="Reading the latest run" />}
      choices={<Choice label="Direction" param="direction" options={directionOptions(FIRST_PAIR)} value={direction} />}>
      <Card label="The most you get" className={ANSWER}>
        <div className={ANSWER_PARTS}>
          <div>
            <p className="m-0 text-lead text-ink-2">{formatAmount(size)} {input} gets you at most</p>
            <div className="animate-late" aria-hidden="true">
              <div className="mt-3 mb-2 overflow-hidden rounded-box max-md:mt-1 max-md:mb-[3px]">
                <Skeleton shape="title" width="min(300px, 100%)" height={56} />
              </div>
              <Skeleton width={220} />
            </div>
          </div>
          <SwapLink />
          <div className={ANSWER_PICTURE}>
            <div className={`relative min-w-0 pl-(--scale) ${SCALE}`} style={{ height: END_Y }}>
              <p className={`${SCALE_WORDS} text-caption font-medium text-ink-2`} style={{ top: FX_Y - 8 }}>FX rate</p>
              <div className="grid grid-cols-3">
                {FIRST_VENUES.map((venue) => (
                  <div key={venue} className="min-w-0 pl-[20px] @max-[960px]/card:pl-1">
                    <p className="m-0 flex items-center gap-2 font-medium max-md:gap-1.5 max-md:text-[length:min(0.875rem,3.7vw)]">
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
              <FxLine lit={false} loading y={FX_Y} className="right-0 left-(--scale)" />
            </div>
          </div>
        </div>
      </Card>
      <Card className="flex flex-1 flex-col gap-3 px-6 pt-[20px] pb-5 max-md:p-4">
        <CardHead title="The larger the swap, the less you get" note={<span className="block max-md:min-h-[40px]">Asking for the latest run.<SlowNote /></span>}>
          <div className="@max-[780px]/card:hidden"><LimitChoice limitBps={limit} /></div>
        </CardHead>
        <UnlitChart ladder={FIRST_LADDER} size={size} />
        <SizeKey venues={FIRST_VENUES.map((venue) => ({ venue, size: <span className="flex h-[20px] animate-late items-center"><Skeleton width={80} /></span> }))} limitBps={limit} faded />
      </Card>
    </PageFrame>
  );
}

export function LoadingOverview() {
  return <LoadingFor page={OverviewShapes} />;
}
