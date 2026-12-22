'use client';

import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { FIRST_LADDER, FIRST_PAIR, FIRST_VENUES, formatAmount } from '../display/index.ts';
import { LoadingFor } from './asked.tsx';
import { Card } from './card.tsx';
import { CardHead } from './card-head.tsx';
import { directionOptions } from './choices.ts';
import { Choice } from './choice.tsx';
import { CELL, CompareHead, FAIR, SIZE_CELL } from './compare-head.tsx';
import { Freshness } from './freshness.tsx';
import { LimitChoice } from './limit-choice.tsx';
import { PageFrame } from './page-frame.tsx';
import type { Asked } from './params.ts';
import { SlowNote } from './slow-note.tsx';
import { COMPARE, COMPARE_TABLE } from './table.constants.ts';

/** The comparison while its numbers are read: the sizes and the venues it always has, with a grey shape in every cell. */
export function CompareShapes({ direction, limit, tokens }: Asked) {
  return (
    <PageFrame
      title="Compare"
      status={<Freshness tone="loading" words="Reading the latest run" />}
      choices={
        <>
          <Choice label="Direction" param="direction" options={directionOptions(FIRST_PAIR)} value={direction} />
          <div className="pt-1 md:hidden"><LimitChoice limitBps={limit} title="Your limit" /></div>
        </>
      }>
      <Card className={COMPARE}>
        <div className="grid min-h-[56px] items-center max-md:hidden">
          <CardHead title="What every venue pays, at every size">
            <LimitChoice limitBps={limit} />
          </CardHead>
        </div>
        <div className={COMPARE_TABLE}>
          <table className="w-full table-fixed border-separate border-spacing-0" aria-hidden="true">
            <CompareHead venues={FIRST_VENUES} tokens={tokens} loading />
            <tbody>
              {FIRST_LADDER.map((size) => (
                <tr key={size}>
                  <th scope="row" className={`${CELL} ${SIZE_CELL} text-left font-medium tabular-nums`}>
                    {formatAmount(size)}
                    <span className="hidden h-[16px] animate-late items-center @max-[920px]/card:flex"><Skeleton width={44} /></span>
                  </th>
                  <td className={`${CELL} ${FAIR} pl-3`}><div className="animate-late"><Skeleton width={64} /></div></td>
                  {FIRST_VENUES.map((venue) => (
                    <td key={venue} className={`${CELL} pl-3 @max-[920px]/card:pl-[2px]`}>
                      <div className="box-border flex min-h-[48px] animate-late items-center justify-between px-3 @max-[920px]/card:flex-col @max-[920px]/card:items-end @max-[920px]/card:justify-center @max-[920px]/card:px-1">
                        <Skeleton width={64} />
                        <Skeleton width={56} />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-[14px] mb-0 text-caption text-ink-2 max-md:px-2">Asking for the latest run.<SlowNote /></p>
      </Card>
    </PageFrame>
  );
}

export function LoadingCompare() {
  return <LoadingFor page={CompareShapes} />;
}
