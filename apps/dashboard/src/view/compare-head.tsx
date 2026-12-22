import { type SwapTokens, venueKind, venueName } from '../display/index.ts';
import { VenueMark } from './venue-mark.tsx';

const HEAD = 'h-[60px] p-0 text-left font-normal text-ink-2 @max-[920px]/card:h-[52px] @max-[920px]/card:text-[13px]';

/** A cell of a row, and the column of the FX rate, which gives way where there is no room for it. */
export const CELL = 'border-0 border-t border-solid border-outline-low px-0 py-[5px]';
export const FAIR = '@max-[920px]/card:hidden';
/** The size a row is about. Where the FX rate has no column, what it gives stands under the size. */
export const SIZE_CELL = '@max-[920px]/card:pl-1.5';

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
        <th scope="col" className={`${HEAD} w-[140px] @max-[920px]/card:w-[62px] ${SIZE_CELL}`}>
          <span className="@max-[920px]/card:font-medium @max-[920px]/card:text-ink">You pay</span>
          <span className="@max-[920px]/card:hidden">, {tokens.input}</span>
          <span className={`hidden text-caption font-medium @max-[920px]/card:block ${loading ? '' : 'text-accent'}`}>FX rate</span>
        </th>
        <th scope="col" className={`${HEAD} ${FAIR} w-[190px] pl-3`}>
          <span className={`block font-medium ${loading ? '' : 'text-accent'}`}>FX rate</span>
          <span className="block text-caption">{tokens.output}</span>
        </th>
        {venues.map((venue) => (
          <th key={venue} scope="col" className={`${HEAD} pl-5 @max-[920px]/card:pr-1 @max-[920px]/card:pl-0`}>
            <span className="flex items-center gap-[10px] @max-[920px]/card:justify-end @max-[920px]/card:gap-1 @max-[304px]/card:[&>svg]:hidden">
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
