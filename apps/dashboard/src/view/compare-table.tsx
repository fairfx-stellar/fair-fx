import { QUOTES_NOTE, type RatesResponse, type VenueSafeSize } from '@fair-fx/api-schema';
import { byVenue, formatAmount, formatPaid, PairState, pairStateOf, percentOf, type SwapTokens, venueKind, venueName } from '../display/index.ts';
import { CompareCell } from './compare-cell.tsx';
import { VenueMark } from './venue-mark.tsx';

interface CompareTableProps {
  /** One answer per size of the ladder, smallest first, and what each size is worth at the FX rate. */
  readonly answers: readonly RatesResponse[];
  readonly fair: readonly (string | null)[];
  readonly safeSizes: readonly VenueSafeSize[];
  readonly limitBps: number;
  readonly tokens: SwapTokens;
}

const HEAD = 'h-[60px] p-0 text-left font-normal text-ink-2 @max-[760px]/card:h-[44px]';
const CELL = 'border-0 border-t border-solid border-outline-low px-0 py-[5px]';
/** The column of the FX rate gives way where there is no room for it. */
const FAIR = '@max-[760px]/card:hidden';
const SAMPLE = 'box-border h-[14px] w-[22px] shrink-0 rounded-[4px]';

/** Every venue at every size: a row per size, a column per venue, red past the limit, a ring at the largest size inside it. */
export function CompareTable({ answers, fair, safeSizes, limitBps, tokens }: CompareTableProps) {
  const venues = [...new Set(answers.flatMap((answer) => answer.venues.map((rate) => rate.venue)))].toSorted(byVenue);
  const judged = answers.some((answer) => pairStateOf(answer) !== PairState.Unknown);
  const limit = percentOf(limitBps);

  return (
    <>
      <table className="w-full table-fixed border-separate border-spacing-0">
        <caption className="sr-only">What each venue pays in {tokens.output} for each size in {tokens.input}, against the FX rate</caption>
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} w-[140px] @max-[760px]/card:w-[56px]`}>
              You pay<span className="@max-[760px]/card:hidden">, {tokens.input}</span>
            </th>
            <th scope="col" className={`${HEAD} ${FAIR} w-[190px] pl-3`}>
              <span className="block font-medium text-accent">FX rate</span>
              <span className="block text-caption">{tokens.output}</span>
            </th>
            {venues.map((venue) => (
              <th key={venue} scope="col" className={`${HEAD} pl-5 @max-[760px]/card:pl-[10px]`}>
                <span className="flex items-center gap-[10px] @max-[760px]/card:gap-1.5">
                  <VenueMark venue={venue} />
                  <span className="min-w-0">
                    <span className="block font-medium text-ink">{venueName(venue)}</span>
                    <span className="block text-caption @max-[960px]/card:hidden">{venueKind(venue)}</span>
                  </span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {answers.map((answer, at) => (
            <tr key={answer.amount}>
              <th scope="row" className={`${CELL} text-left font-medium`}>{formatAmount(answer.amount)}</th>
              <td className={`${CELL} ${FAIR} pl-3 text-ink-2`}>{fair[at] == null ? 'No FX rate' : formatPaid(fair[at])}</td>
              {venues.map((venue) => (
                <td key={venue} className={`${CELL} pl-3 @max-[760px]/card:pl-1`}>
                  <CompareCell
                    rate={answer.venues.find((candidate) => candidate.venue === venue)}
                    limitBps={limitBps}
                    pair={pairStateOf(answer)}
                    largest={safeSizes.some((safe) => safe.venue === venue && safe.safe_size === answer.amount)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-[14px] flex flex-wrap items-center gap-x-[28px] gap-y-2 text-caption text-ink-2">
        {judged ? (
          <>
            <span className="flex items-center gap-2"><span className={`${SAMPLE} border-[1.5px] border-ink`} />The largest size inside {limit}</span>
            <span className="flex items-center gap-2"><span className={`${SAMPLE} bg-danger-low`} />More than {limit} less than the FX rate</span>
          </>
        ) : null}
        <span>{QUOTES_NOTE.replace(/\.$/, '')}</span>
      </div>
    </>
  );
}
