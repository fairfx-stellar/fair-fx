'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { HistoryRange } from '../api/index.ts';
import { venueName, venueTone } from '../display/index.ts';
import { linePath, nearestIndex, scaleOf, TICK_MS, timeTicks, VALUE_TICKS, valueDomain, valueTicks, type HistoryChart as Chart } from '../history/index.ts';
import { ChartAxes, type Plot } from './chart-axes.tsx';
import { ChartCrosshair, ChartReadout, LineKey } from './chart-readout.tsx';

/** The width drawn before the chart is measured, and the widths below which it is shorter and the axis tighter. */
const FIRST_WIDTH = 720;
const NARROW = 480;
const TALL = 300;
const SHORT = 220;
const MARGIN = { left: 56, right: 16, top: 16, bottom: 32 };

interface HistoryChartProps {
  readonly chart: Chart;
  readonly limitBps: number;
  readonly range: HistoryRange;
  /** What the chart shows, for a screen reader: the table under it has every value. */
  readonly label: string;
}

/** Each venue against the FX rate over time, a line per venue, with the limit dashed and a readout on hover. */
export function HistoryChart({ chart, limitBps, range, label }: HistoryChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(FIRST_WIDTH);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const frame = box.current;
    if (frame === null) {
      return undefined;
    }

    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  const height = width < NARROW ? SHORT : TALL;
  const plot: Plot = { left: MARGIN.left, right: width - MARGIN.right, top: MARGIN.top, bottom: height - MARGIN.bottom };
  const times = chart.times.map((time) => Date.parse(time));
  const first = times[0] ?? 0;
  const last = times.at(-1) ?? first;
  const x = scaleOf([first, last], [plot.left, plot.right]);
  const ticks = valueTicks(...valueDomain(chart.lines, limitBps), VALUE_TICKS);
  const y = scaleOf([ticks[0], ticks.at(-1) ?? ticks[0]], [plot.bottom, plot.top]);
  const xAt = (index: number) => x(times[index]);
  const step = width < NARROW && range === HistoryRange.Day ? 2 * TICK_MS[range] : TICK_MS[range];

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
    <div className="grid gap-3">
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-caption text-ink">
        {chart.lines.map((line) => (
          <li key={line.venue} className="inline-flex items-center gap-2">
            <LineKey venue={line.venue} />
            {venueName(line.venue)}
          </li>
        ))}
      </ul>
      <div className="relative min-w-0" ref={box}>
        <svg
          className="block touch-pan-y overflow-visible rounded-s focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
          width={width} height={height} role="img" aria-label={label} tabIndex={0} onPointerMove={point} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
          <ChartAxes plot={plot} valueTicks={ticks} timeTicks={timeTicks(first, last, step)} hours={range === HistoryRange.Day} limitBps={limitBps} x={x} y={y} />
          {chart.lines.map((line) => (
            <path
              key={line.venue}
              d={linePath(line.values, xAt, y)}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{ stroke: `var(--anth-data-${venueTone(line.venue)})` }}
            />
          ))}
          {at === null ? null : <ChartCrosshair plot={plot} lines={chart.lines} at={at} px={xAt(at)} y={y} />}
        </svg>
        {at === null ? null : <ChartReadout plot={plot} lines={chart.lines} at={at} time={chart.times[at]} px={xAt(at)} />}
      </div>
    </div>
  );
}
