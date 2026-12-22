import type { VenueRate } from '@fair-fx/api-schema';
import { depthOf } from '../curve/index.ts';
import { DEFAULT_LIMIT_BPS, FIRST_VENUES, formatPaid, PairState } from '../display/index.ts';
import { FxLine } from '../view/fx-line.tsx';
import { AnswerColumn } from './answer-column.tsx';

interface AnswersWideProps {
  /** None while the page has no numbers: then only the names stand over the line. */
  readonly venues: readonly VenueRate[];
  readonly state: PairState | undefined;
  readonly fair: string | null;
  readonly best: string | undefined;
  readonly token: string;
  readonly loading: boolean;
}

/** Where the FX rate runs, in pixels from the top of the picture, and how far under it the deepest point hangs. */
const FX_Y = 162;
const DEEP = 182;
/** The room over the line for a venue that pays more, under its amount. */
const ABOVE = 28;
/** The picture's height, and without a rate to hang anything under. */
const HEIGHT = 400;
const FLAT = 200;

/** The three answers on a wide screen: the amounts over the FX rate, and each venue hanging under it by what it pays less. */
export function AnswersWide({ venues, state, fair, best, token, loading }: AnswersWideProps) {
  const lit = state !== undefined && state !== PairState.Unknown;
  const perBps = DEEP / depthOf(venues.flatMap((rate) => rate.shortfall_bps ?? []), DEFAULT_LIMIT_BPS, DEEP / ABOVE);
  const columns = venues.length === 0 ? FIRST_VENUES : venues.map(({ venue }) => venue);

  return (
    <div className="relative mt-[40px] max-md:hidden" style={{ height: lit || loading ? HEIGHT : FLAT }}>
      <FxLine lit={lit} loading={loading} y={FX_Y} className="inset-x-0" />
      {fair === null ? null : <p className="absolute right-0 m-0 font-medium text-accent max-xl:-mt-[60px]" style={{ top: FX_Y + 18 }}>FX rate, {formatPaid(fair)} {token}</p>}
      <div className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((venue) => (
          <AnswerColumn key={venue} venue={venue} rate={venues.find((rate) => rate.venue === venue)} fair={fair} token={token} best={venue === best} fxY={FX_Y} perBps={perBps} deep={DEEP} lit={lit} />
        ))}
      </div>
    </div>
  );
}
