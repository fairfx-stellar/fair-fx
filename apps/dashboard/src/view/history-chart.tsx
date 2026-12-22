'use client';

import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { HistoryRange } from '../api/index.ts';
import { venueLook } from '../display/index.ts';
import { type ClosedSpan, type HistoryChart as Chart, linePath, nearestIndex, scaleOf, VALUE_TICKS, valueTicks } from '../history/index.ts';
import { ChartPointer } from './chart-pointer.tsx';
import { ChartReadout } from './chart-readout.tsx';
import { Current } from './current.tsx';
import { LessAxis } from './less-axis.tsx';
import { LitLine } from './lit-line.tsx';
import { DRAWN, NUMBERS } from './motion.constants.ts';
import { TimeAxis } from './time-axis.tsx';
import { Tube } from './tube.tsx';
import { useSize } from './use-size.ts';
import { VENUE_CLASS } from './venue.constants.ts';

/** The size drawn before the chart is measured, that of the drawing, and the width below which its axis is tighter. */
const FIRST = { width: 1240, height: 488 };
const NARROW = 640;

interface HistoryChartProps {
  readonly chart: Chart;
  /** When the FX market was closed: the FX rate did not move, and a venue may drift from it. */
  readonly closed: readonly ClosedSpan[];
  /** The basis points the chart shows, lowest first. A line under them runs off the bottom. */
  readonly domain: readonly [number, number];
  readonly limitBps: number;
  readonly range: HistoryRange;
  /** What the chart shows, for a screen reader: the table under it has every value. */
  readonly label: string;
}

/** Each venue against the FX rate over time, with the limit dashed and a readout at the pointer. */
export function HistoryChart({ chart, closed, domain: [low, high], limitBps, range, label }: HistoryChartProps) {
  const [box, { width, height }] = useSize(FIRST);
  const [at, setAt] = useState<number | null>(null);
  const clip = useId();
  const plot = { left: width < NARROW ? 60 : 72, right: width - (width < NARROW ? 4 : 16), top: 16, bottom: height - 30 };
  const times = chart.times.map((time) => Date.parse(time));
  const [first, last] = [times[0] ?? 0, times.at(-1) ?? 0];
  const x = scaleOf([first, last], [plot.left, plot.right]);
  const room = (high - low) * 0.06;
  const y = scaleOf([high + room, low - room], [plot.top, plot.bottom]);
  const xAt = (index: number) => x(times[index]);

  const point = (event: PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setAt(nearestIndex(event.clientX - bounds.left, times.length, plot.left, plot.right));
  };

  const key = (event: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (event.key === 'Escape') {
      setAt(null);
    } else if (event.key in moves) {
      event.preventDefault();
      setAt((current) => Math.min(times.length - 1, Math.max(0, (current ?? times.length - 1) + moves[event.key])));
    }
  };

  return (
    <div className="relative h-[488px] overflow-x-clip @max-[640px]/card:h-[340px]" ref={box}>
      <svg
        className="absolute inset-0 touch-pan-y overflow-visible rounded-chip outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        width={width} height={height} role="img" aria-label={label} tabIndex={0} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
        <clipPath id={clip} key={`${label} ${range} ${first}`}>
          <rect className={DRAWN} x={plot.left - 2} y={plot.top - 14} width={plot.right - plot.left + 4} height={plot.bottom - plot.top + 14} />
        </clipPath>
        <TimeAxis plot={plot} from={first} to={last} x={x} range={range} closed={closed} />
        <LessAxis plot={plot} ticks={valueTicks(low, high, VALUE_TICKS).filter((tick) => tick >= low - room && tick <= high + room)} limitBps={limitBps} y={y} lit />
        <LitLine plot={plot} y={y(0)} lit widths={[4, 1.4]} />
        <g className={NUMBERS}>
          {chart.lines.map((line) => (
            <Tube key={line.venue} d={linePath(line.values, xAt, y)} look={VENUE_CLASS[venueLook(line.venue)]} widths={[2.5, 1]} clip={clip} />
          ))}
        </g>
        {at === null ? null : <ChartPointer plot={plot} lines={chart.lines} at={at} px={xAt(at)} y={y} />}
      </svg>
      <Current whenBusy className="h-[4px]" style={{ left: plot.left, width: plot.right - plot.left, top: y(0) - 2 }} />
      {at === null ? null : <ChartReadout plot={plot} lines={chart.lines} at={at} time={chart.times[at]} px={xAt(at)} />}
    </div>
  );
}
