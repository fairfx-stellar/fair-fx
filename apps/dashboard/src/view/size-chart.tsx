'use client';

import { useId } from 'react';
import { type Box, placeLabels, runsOf, smoothPath } from '../curve/index.ts';
import { venueLook } from '../display/index.ts';
import { DEEPEST_BPS, scaleOf } from '../history/index.ts';
import { Current } from './current.tsx';
import { LessAxis } from './less-axis.tsx';
import { LitLine } from './lit-line.tsx';
import { DRAWN, FOLLOWS } from './motion.constants.ts';
import { SizeAxis } from './size-axis.tsx';
import { labelsOf, lineBoxes, sizeLines, type SizeRow } from './size-lines.ts';
import { SizeMarks } from './size-marks.tsx';
import { SizeStrip } from './size-strip.tsx';
import { Tube } from './tube.tsx';
import { useChoice } from './use-choice.ts';
import { useSize } from './use-size.ts';
import { UNLIT_CLASS, VENUE_CLASS } from './venue.constants.ts';

/** The size drawn before the chart is measured, that of the drawing. */
const FIRST = { width: 1240, height: 404 };
/** Under this width the sizes no longer fit under the chart, nor the words on it: a row that slides and a key take their place. */
const NARROW = 780;
/** The least it shows over the FX rate, and the most, so one odd quote cannot flatten the rest. */
const OVER = [21, 300] as const;
const TICKS = [-100, -200, -300, -400];

interface SizeChartProps {
  readonly rows: readonly SizeRow[];
  readonly ladder: readonly string[];
  readonly size: string;
  readonly limitBps: number;
  /** Whether the run is judged. With its light off the chart has no rings and no limit line. */
  readonly lit: boolean;
  /** The venue that pays the most at the size: its line gives the most light. */
  readonly best?: string;
}

/** What each venue pays as the swap grows, against the FX rate. The bright column is the size picked under it. */
export function SizeChart({ rows, ladder, size, limitBps, lit, best }: SizeChartProps) {
  const [box, { width, height }] = useSize(FIRST);
  // Every size is in `rows` already, so the column goes to the one picked before the server answers.
  const [shown, choose] = useChoice('size', size);
  const clip = useId();
  const narrow = width < NARROW;
  const plot = { left: narrow ? 54 : 72, right: width - (narrow ? 22 : 36), top: 16, bottom: height - (narrow ? 28 : 48) };
  const over = Math.min(OVER[1], Math.max(OVER[0], ...rows.flatMap((row) => row.gaps.map((gap) => -(gap ?? 0)))));
  const y = scaleOf([over, -DEEPEST_BPS], [plot.top + 14, plot.bottom]);
  const lines = sizeLines(rows, ladder, shown, { plot, y });
  const labels = narrow ? new Map<string, Box>() : placeLabels(labelsOf(lines, lit), { x: plot.left, y: 0, width: width - plot.left, height: plot.bottom + 4 }, lineBoxes(lines, plot, y(0)));
  const column = lines.columnX;
  const columnWidth = narrow ? 24 : 72;
  // New numbers are other lines, so they are drawn anew; a new size or limit leaves them as they are.
  const drawing = rows.map(({ venue, gaps }) => `${venue} ${gaps.join()}`).join(' ');

  return (
    <>
      <div className="relative min-h-[322px] flex-1 overflow-x-clip @max-[780px]/card:min-h-[258px]" ref={box}>
        {lit ? <div className={`absolute left-0 bg-linear-to-t from-column to-column-low transition-transform ${FOLLOWS}`} style={{ transform: `translateX(${column - columnWidth / 2}px)`, width: columnWidth, top: plot.top, bottom: height - plot.bottom - (narrow ? 0 : 16) }} /> : null}
        <svg className="absolute inset-0 overflow-visible" width={width} height={height} role="img" aria-label="What each venue pays as the swap grows, against the FX rate. The Compare page has every number.">
          <LessAxis plot={plot} ticks={TICKS} limitBps={limitBps} y={y} lit={lit} />
          <LitLine plot={plot} y={y(0)} lit={lit} widths={[5, 1.8]} />
          <g key={drawing} className="transition-opacity duration-(--anth-change) group-data-[busy~=direction]/page:opacity-50 group-data-[busy~=direction]/page:delay-(--anth-wait)">
            <clipPath id={clip}>
              <rect className={DRAWN} x={0} y={0} width={width} height={plot.bottom} />
            </clipPath>
            {lines.venues.map((line) => (
              <Tube
                key={line.venue}
                d={runsOf(line.points).map(smoothPath).join('')}
                look={lit ? VENUE_CLASS[venueLook(line.venue)] : UNLIT_CLASS}
                widths={[4, 1.4]}
                bright={line.venue === best}
                clip={clip}
              />
            ))}
            <SizeMarks venues={lines.venues} labels={labels} lit={lit} narrow={narrow} bottom={plot.bottom} />
          </g>
        </svg>
        {lit ? <Current whenBusy className="h-[5px]" style={{ left: plot.left, width: plot.right - plot.left, top: y(0) - 2.5 }} /> : null}
        <SizeAxis ladder={ladder} shown={shown} onChoose={choose} narrow={narrow} plot={plot} />
      </div>
      <SizeStrip ladder={ladder} shown={shown} onChoose={choose} width={width} />
    </>
  );
}
