import { formatAmount, venueName } from '../display/index.ts';
import type { SizeRow } from './size-lines.ts';
import { VenueMark } from './venue-mark.tsx';

/** Under a narrow chart, whose lines leave no room for words: whose mark is whose, and how far each venue is safe. */
export function SizeKey({ rows, lit }: { rows: readonly SizeRow[]; lit: boolean }) {
  return (
    <ul className="m-0 hidden list-none grid-cols-3 gap-3 p-0 @max-[760px]/card:grid">
      {rows.map(({ venue, safeSize }) => (
        <li key={venue}>
          <span className="flex items-center gap-2 text-body font-medium">
            <VenueMark venue={venue} faded={!lit} />
            {venueName(venue)}
          </span>
          {lit ? <span className="text-caption text-ink-2 tabular-nums">{safeSize === '0' ? 'No safe size' : `Safe to ${formatAmount(safeSize)}`}</span> : null}
        </li>
      ))}
    </ul>
  );
}
