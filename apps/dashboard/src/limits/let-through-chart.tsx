import { useId } from 'react';
import { runsOf, sizeShare, smoothPath } from '../curve/index.ts';
import { formatAmount, venueLook } from '../display/index.ts';
import { scaleOf } from '../history/index.ts';
import { LessAxis } from '../view/less-axis.tsx';
import { LitLine } from '../view/lit-line.tsx';
import { DRAWN } from '../view/motion.constants.ts';
import { Tube } from '../view/tube.tsx';
import { useSize } from '../view/use-size.ts';
import { UNLIT_CLASS, VENUE_CLASS } from '../view/venue.constants.ts';
import { type LatestRun, stepFor } from './let-through.ts';

const FIRST = { width: 536, height: 250 };
/** The least and the most the picture shows over the FX rate, in basis points, for a scale of one percent a line. */
const OVER = [21, 100] as const;
const LINES = [1, 2, 3, 4];
/** How far under the last line the picture goes, in lines. */
const DEPTH = 4.2;

/** What each venue pays as the swap grows, with the limit of the form across it. */
export function LetThroughChart({ run, limitBps }: { run: LatestRun; limitBps: number }) {
  const [box, { width, height }] = useSize(FIRST);
  const clip = useId();
  const step = stepFor(limitBps);
  const plot = { left: 64, right: width - 28, top: 24, bottom: height - 28 };
  const over = Math.min(OVER[1], Math.max(OVER[0], ...run.rows.flatMap(({ gaps }) => gaps.map((gap) => -(gap ?? 0))))) * (step / 100);
  const y = scaleOf([over, -DEPTH * step], [plot.top, plot.bottom]);
  const xOf = (rung: string) => plot.left + sizeShare(rung, run.ladder) * (plot.right - plot.left);

  return (
    <div ref={box} className="relative h-[250px]">
      <svg className="absolute inset-0 overflow-visible" width={width} height={height} role="img" aria-label="What each venue pays as the swap grows, against the FX rate and your limit. The list under it says how far each venue goes.">
        <LessAxis plot={plot} ticks={LINES.map((line) => -line * step)} limitBps={limitBps} y={y} lit={run.judged} />
        <LitLine plot={plot} y={y(0)} lit={run.judged} widths={[4, 1.4]} />
        <clipPath id={clip}><rect className={DRAWN} x={0} y={0} width={width} height={plot.bottom} /></clipPath>
        {run.rows.map(({ venue, gaps }) => (
          <Tube
            key={venue}
            d={runsOf(gaps.map((gap, at) => (gap === null ? null : { x: xOf(run.ladder[at]), y: y(-gap) }))).map(smoothPath).join('')}
            look={run.judged ? VENUE_CLASS[venueLook(venue)] : UNLIT_CLASS}
            widths={[3, 1.2]}
            clip={clip}
          />
        ))}
        {run.ladder.filter((rung) => /^10+$/.test(rung)).map((rung) => (
          <text key={rung} className="fill-ink-2 text-caption tabular-nums" x={xOf(rung)} y={height - 8} textAnchor="middle">{formatAmount(rung)}</text>
        ))}
      </svg>
    </div>
  );
}
