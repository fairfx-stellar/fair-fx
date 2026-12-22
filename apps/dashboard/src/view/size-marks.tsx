import type { Box } from '../curve/index.ts';
import { formatAmount, venueLook, venueName } from '../display/index.ts';
import { APPEAR } from './motion.constants.ts';
import { REACH_WIDTH, type SizeLine } from './size-lines.ts';
import { VENUE_CLASS } from './venue.constants.ts';
import { VenueMark } from './venue-mark.tsx';

interface SizeMarksProps {
  readonly venues: readonly SizeLine[];
  readonly labels: ReadonlyMap<string, Box>;
  readonly lit: boolean;
  /** With no room for words each line ends in the mark of its venue, and how far it is safe is said under the chart. */
  readonly narrow: boolean;
  /** The end of the plot, in pixels from the top: a point under it is not shown. */
  readonly bottom: number;
}

/**
 * What stands on the lines of the chart of sizes, once they are drawn: a point at the size picked, a ring at
 * the largest size inside the limit, and the names. Each fades in at its place, since between two sizes
 * nothing was measured.
 */
export function SizeMarks({ venues, labels, lit, narrow, bottom }: SizeMarksProps) {
  return (
    <g className="animate-marks">
      {venues.map(({ venue, safeSize, chosen, reach, end }) => {
        const look = VENUE_CLASS[venueLook(venue)];
        const [name, reachWords] = [labels.get(venue), labels.get(`${venue} reach`)];

        return (
          <g key={venue}>
            {lit && chosen && chosen.y <= bottom ? <circle key={`size ${chosen.x}`} className={`stroke-surface-1 ${look.fill} ${APPEAR}`} cx={chosen.x} cy={chosen.y} r={5} strokeWidth={2} /> : null}
            {lit && reach && !narrow ? <circle key={`reach ${safeSize}`} className={`fill-surface-1 ${look.tube} ${APPEAR}`} cx={reach.x} cy={reach.y} r={7} strokeWidth={3} /> : null}
            {narrow && end ? <VenueMark venue={venue} faded={!lit} at={end} /> : null}
            {name ? <text className="fill-ink text-[13px] font-medium" x={name.x} y={name.y + name.height / 2} dy="0.35em">{venueName(venue)}</text> : null}
            {reachWords ? (
              <g key={`words ${safeSize}`} className={`font-medium ${APPEAR}`}>
                <rect className="fill-surface-1" {...reachWords} rx={6} />
                <text className="fill-ink text-caption tabular-nums" x={reachWords.x + REACH_WIDTH / 2} y={reachWords.y + reachWords.height / 2} dy="0.35em" textAnchor="middle">Safe to {formatAmount(safeSize)}</text>
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}
