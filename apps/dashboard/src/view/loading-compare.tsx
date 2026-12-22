'use client';

import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { FIRST_LADDER, FIRST_PAIR, FIRST_VENUES, formatAmount } from '../display/index.ts';
import { LoadingFor } from './asked.tsx';
import { Card } from './card.tsx';
import { CardHead } from './card-head.tsx';
import { directionOptions } from './choices.ts';
import { Choice } from './choice.tsx';
import { CELL, CompareHead, FAIR } from './compare-head.tsx';
import { Freshness } from './freshness.tsx';
import { LimitChoice } from './limit-choice.tsx';
import { PageFrame } from './page-frame.tsx';
import type { Asked } from './params.ts';
import { SlowNote } from './slow-note.tsx';

/** The comparison while its numbers are read: the sizes and the venues it always has, with a grey shape in every cell. */
export function CompareShapes({ direction, limit, tokens }: Asked) {
  return (
    <PageFrame
      title="Compare"
      status={<Freshness tone="loading" words="Reading the latest run" />}
      choices={<Choice label="Direction" param="direction" options={directionOptions(FIRST_PAIR)} value={direction} />}>
      <Card className="px-6 pt-4 pb-[20px]">
        <div className="grid min-h-[56px] items-center">
          <CardHead title="What every venue pays, at every size">
            <LimitChoice limitBps={limit} />
          </CardHead>
        </div>
        <table className="w-full table-fixed border-separate border-spacing-0" aria-hidden="true">
          <CompareHead venues={FIRST_VENUES} tokens={tokens} loading />
          <tbody>
            {FIRST_LADDER.map((size) => (
              <tr key={size}>
                <th scope="row" className={`${CELL} text-left font-medium tabular-nums`}>{formatAmount(size)}</th>
                <td className={`${CELL} ${FAIR} pl-3`}><div className="animate-late"><Skeleton width={64} /></div></td>
                {FIRST_VENUES.map((venue) => (
                  <td key={venue} className={`${CELL} pl-3 @max-[760px]/card:pl-1`}>
                    <div className="box-border flex min-h-[48px] animate-late items-center justify-between px-3 @max-[760px]/card:flex-col @max-[760px]/card:items-start @max-[760px]/card:justify-center @max-[760px]/card:px-1.5">
                      <Skeleton width={64} />
                      <Skeleton width={56} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-[14px] mb-0 text-caption text-ink-2">Asking for the latest run.<SlowNote /></p>
      </Card>
    </PageFrame>
  );
}

export function LoadingCompare() {
  return <LoadingFor page={CompareShapes} />;
}
