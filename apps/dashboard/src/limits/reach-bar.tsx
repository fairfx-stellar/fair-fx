import { formatAmount, venueLook, venueName } from '../display/index.ts';
import { VENUE_CLASS } from '../view/venue.constants.ts';
import { VenueMark } from '../view/venue-mark.tsx';

interface ReachBarProps {
  readonly venue: string;
  readonly ladder: readonly string[];
  /** How many of the sizes go through. `null` when the run cannot be judged. */
  readonly rungs: number | null;
  readonly token: string;
}

/** How large a swap through one venue may be under the limit: a piece of the bar for each size that was quoted. */
export function ReachBar({ venue, ladder, rungs, token }: ReachBarProps) {
  const words = rungs === null ? 'Not judged' : rungs === 0 ? 'No size' : `up to ${formatAmount(ladder[rungs - 1])} ${token}`;

  return (
    <li className="grid gap-2 max-md:gap-1.5">
      <span className="flex items-center gap-2">
        <VenueMark venue={venue} faded={rungs === null} />
        <span className="font-medium">{venueName(venue)}</span>
        <span className="ml-auto tabular-nums">{words}</span>
      </span>
      <span className="flex gap-1" aria-hidden="true">
        {ladder.map((rung, at) => (
          <span key={rung} className={`h-[10px] flex-1 rounded-[4px] transition-colors duration-(--anth-change) ${at < (rungs ?? 0) ? VENUE_CLASS[venueLook(venue)].background : 'bg-surface-3'}`} />
        ))}
      </span>
    </li>
  );
}
