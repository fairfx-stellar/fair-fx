import type { ReactNode } from 'react';
import { venueName } from '../display/index.ts';
import { LimitChoice } from './limit-choice.tsx';
import { VenueMark } from './venue-mark.tsx';

interface SizeKeyProps {
  /** What each venue says beside its name: the largest size inside the limit. */
  readonly venues: readonly { readonly venue: string; readonly size: ReactNode }[];
  readonly limitBps: number;
  readonly faded?: boolean;
}

/** Under a narrow chart, whose lines leave no room for words: the limit, whose mark is whose, and how far each venue is safe. */
export function SizeKey({ venues, limitBps, faded = false }: SizeKeyProps) {
  return (
    <div className="mt-1 hidden gap-3 border-0 border-t border-solid border-outline-low pt-4 @max-[780px]/card:grid">
      <LimitChoice limitBps={limitBps} title="The largest swap inside your limit" />
      <ul className="m-0 grid list-none gap-[10px] p-0">
        {venues.map(({ venue, size }) => (
          <li key={venue} className="flex items-center gap-2">
            <VenueMark venue={venue} faded={faded} />
            {venueName(venue)}
            <span className="ml-auto font-medium tabular-nums">{size}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
