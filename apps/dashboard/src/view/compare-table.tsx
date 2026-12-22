import { QUOTES_NOTE, type RatesResponse, type VenueSafeSize } from '@fair-fx/api-schema';
import { byVenue, formatAmount, formatPaid, PairState, pairStateOf, percentOf, type SwapTokens } from '../display/index.ts';
import { CompareCell } from './compare-cell.tsx';
import { CELL, CompareHead, FAIR, SIZE_CELL } from './compare-head.tsx';
import { NUMBERS } from './motion.constants.ts';
import { COMPARE_TABLE } from './table.constants.ts';

interface CompareTableProps {
  /** One answer per size of the ladder, smallest first, and what each size is worth at the FX rate. */
  readonly answers: readonly RatesResponse[];
  readonly fair: readonly (string | null)[];
  readonly safeSizes: readonly VenueSafeSize[];
  readonly limitBps: number;
  readonly tokens: SwapTokens;
}

const SAMPLE = 'box-border h-[14px] w-[22px] shrink-0 rounded-[4px]';

/** Every venue at every size: a row per size, a column per venue, red past the limit, a ring at the largest size inside it. */
export function CompareTable({ answers, fair, safeSizes, limitBps, tokens }: CompareTableProps) {
  const venues = [...new Set(answers.flatMap((answer) => answer.venues.map((rate) => rate.venue)))].toSorted(byVenue);
  const judged = answers.some((answer) => pairStateOf(answer) !== PairState.Unknown);
  const limit = percentOf(limitBps);

  return (
    <>
      <div className={COMPARE_TABLE}>
        <table className="w-full table-fixed border-separate border-spacing-0">
          <caption className="sr-only">What each venue pays in {tokens.output} for each size in {tokens.input}, against the FX rate</caption>
          <CompareHead venues={venues} tokens={tokens} />
          <tbody className={`tabular-nums ${NUMBERS}`}>
            {answers.map((answer, at) => (
              <tr key={answer.amount}>
                <th scope="row" className={`${CELL} ${SIZE_CELL} text-left font-medium`}>
                  {formatAmount(answer.amount)}
                  <span className="hidden text-caption font-normal text-ink-2 @max-[920px]/card:block">{fair[at] == null ? 'No FX rate' : formatPaid(fair[at])}</span>
                </th>
                <td className={`${CELL} ${FAIR} pl-3 text-ink-2`}>{fair[at] == null ? 'No FX rate' : formatPaid(fair[at])}</td>
                {venues.map((venue) => (
                  <td key={venue} className={`${CELL} pl-3 @max-[920px]/card:pl-[2px]`}>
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
      </div>
      <div className="mt-[14px] flex flex-wrap items-center gap-x-[28px] gap-y-2 text-caption text-ink-2 max-md:px-2">
        {judged ? (
          <>
            <span className="flex items-center gap-2"><span className={`${SAMPLE} border-[1.5px] border-ink`} />The largest size inside {limit}</span>
            <span className="flex items-center gap-2"><span className={`${SAMPLE} bg-danger-low`} />More than {limit} less than the FX rate</span>
          </>
        ) : null}
        <span>
          <span className="hidden @max-[920px]/card:inline">Amounts in {tokens.output}. </span>
          {QUOTES_NOTE.replace(/\.$/, '')}
        </span>
      </div>
    </>
  );
}
