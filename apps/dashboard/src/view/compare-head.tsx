import { type SwapTokens, venueKind, venueName } from '../display/index.ts';
import { VenueMark } from './venue-mark.tsx';

const HEAD = 'h-[60px] p-0 text-left font-normal text-ink-2 @max-[760px]/card:h-[44px]';

/** A cell of a row, and the column of the FX rate, which gives way where there is no room for it. */
export const CELL = 'border-0 border-t border-solid border-outline-low px-0 py-[5px]';
export const FAIR = '@max-[760px]/card:hidden';

interface CompareHeadProps {
  readonly venues: readonly string[];
  readonly tokens: SwapTokens;
  /** Whether there are numbers under it. Without them nothing in it has its light. */
  readonly loading?: boolean;
}

/** The head of the table: what is paid, what the FX rate gives, and a column per venue. */
export function CompareHead({ venues, tokens, loading = false }: CompareHeadProps) {
  return (
    <thead>
      <tr>
        <th scope="col" className={`${HEAD} w-[140px] @max-[760px]/card:w-[56px]`}>
          You pay<span className="@max-[760px]/card:hidden">, {tokens.input}</span>
        </th>
        <th scope="col" className={`${HEAD} ${FAIR} w-[190px] pl-3`}>
          <span className={`block font-medium ${loading ? '' : 'text-accent'}`}>FX rate</span>
          <span className="block text-caption">{tokens.output}</span>
        </th>
        {venues.map((venue) => (
          <th key={venue} scope="col" className={`${HEAD} pl-5 @max-[760px]/card:pl-[10px]`}>
            <span className="flex items-center gap-[10px] @max-[760px]/card:gap-1.5">
              <VenueMark venue={venue} faded={loading} />
              <span className="min-w-0">
                <span className="block font-medium text-ink">{venueName(venue)}</span>
                <span className="block text-caption @max-[960px]/card:hidden">{venueKind(venue)}</span>
              </span>
            </span>
          </th>
        ))}
      </tr>
    </thead>
  );
}
