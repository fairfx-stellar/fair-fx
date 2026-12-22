'use client';

import { useId } from 'react';
import { type Box, placeLabels, runsOf, smoothPath } from '../curve/index.ts';
import { formatAmount, venueLook, venueName } from '../display/index.ts';
import { DEEPEST_BPS, scaleOf } from '../history/index.ts';
import { LessAxis } from './less-axis.tsx';
import { SizeAxis } from './size-axis.tsx';
import { labelsOf, lineBoxes, REACH_WIDTH, sizeLines, type SizeRow } from './size-lines.ts';
import { Tube } from './tube.tsx';
import { useSize } from './use-size.ts';
import { FX_CLASS, UNLIT_CLASS, VENUE_CLASS } from './venue.constants.ts';
import { VenueMark } from './venue-mark.tsx';

/** The size drawn before the chart is measured, that of the drawing. */
const FIRST = { width: 1240, height: 404 };
/** Under this width the sizes no longer fit under the chart, nor the words on it: a menu and a key take their place. */
const NARROW = 760;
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
  const clip = useId();
  const narrow = width < NARROW;
  const plot = { left: narrow ? 56 : 72, right: width - (narrow ? 12 : 36), top: 16, bottom: height - 48 };
  const over = Math.min(OVER[1], Math.max(OVER[0], ...rows.flatMap((row) => row.gaps.map((gap) => -(gap ?? 0)))));
  const y = scaleOf([over, -DEEPEST_BPS], [plot.top + 14, plot.bottom]);
  const lines = sizeLines(rows, ladder, size, { plot, y });
  const labels = narrow ? new Map<string, Box>() : placeLabels(labelsOf(lines, lit), { x: plot.left, y: 0, width: width - plot.left, height: plot.bottom + 4 }, lineBoxes(lines, plot, y(0)));
  const column = lines.columnX;
  const columnWidth = narrow ? 24 : 72;

  return (
    <div className="relative min-h-[322px] flex-1 overflow-x-clip" ref={box}>
      {lit ? <div className="absolute bg-linear-to-t from-column to-column-low" style={{ left: column - columnWidth / 2, width: columnWidth, top: plot.top, bottom: 32 }} /> : null}
      <svg className="absolute inset-0 overflow-visible" width={width} height={height} role="img" aria-label="What each venue pays as the swap grows, against the FX rate. The Compare page has every number.">
        <clipPath id={clip}>
          <rect x={0} y={0} width={width} height={plot.bottom} />
        </clipPath>
        <LessAxis plot={plot} ticks={TICKS} limitBps={limitBps} y={y} lit={lit} />
        <Tube d={`M${plot.left},${y(0)}H${plot.right}`} look={lit ? FX_CLASS : UNLIT_CLASS} widths={[5, 1.8]} />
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
        {lit
          ? lines.venues.map((line) => (
              <g key={line.venue} className="stroke-surface-1">
                {line.chosen && line.chosen.y <= plot.bottom ? <circle className={VENUE_CLASS[venueLook(line.venue)].fill} cx={line.chosen.x} cy={line.chosen.y} r={5} strokeWidth={2} /> : null}
                {line.reach ? <circle className={`fill-surface-1 ${VENUE_CLASS[venueLook(line.venue)].tube}`} cx={line.reach.x} cy={line.reach.y} r={7} strokeWidth={3} /> : null}
              </g>
            ))
          : null}
        {narrow ? lines.venues.map(({ venue, end }) => (end ? <VenueMark key={venue} venue={venue} faded={!lit} at={end} /> : null)) : null}
        {lines.venues.map((line) => {
          const [name, reach] = [labels.get(line.venue), labels.get(`${line.venue} reach`)];

          return (
            <g key={line.venue} className="fill-ink font-medium">
              {name ? <text className="text-[13px]" x={name.x} y={name.y + name.height / 2} dy="0.35em">{venueName(line.venue)}</text> : null}
              {reach ? (
                <>
                  <rect className="fill-surface-1" {...reach} rx={6} />
                  <text className="text-caption tabular-nums" x={reach.x + REACH_WIDTH / 2} y={reach.y + reach.height / 2} dy="0.35em" textAnchor="middle">Safe to {formatAmount(line.safeSize)}</text>
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
      <SizeAxis ladder={ladder} size={size} narrow={narrow} plot={plot} />
    </div>
  );
}
