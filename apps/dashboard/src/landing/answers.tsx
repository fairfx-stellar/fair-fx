import { DEFAULT_SIZE, DEFAULT_LIMIT_BPS, FIRST_PAIR, FIRST_VENUES, bestOf, byVenue, PairState, percentOf, venueName } from '../display/index.ts';
import { Card } from '../view/card.tsx';
import { Facts } from '../view/facts.tsx';
import { FxLine } from '../view/fx-line.tsx';
import { OneSize } from '../view/one-size.tsx';
import { VenueMark } from '../view/venue-mark.tsx';
import { AnswersWide } from './answers-wide.tsx';
import { gapAmount } from './landing-numbers.ts';
import { answersNote, answersTitle, type NoNumbers } from './landing-words.ts';
import { PART, ROOM } from './landing.constants.ts';
import type { Landing, LandingNumbers } from './landing.types.ts';
import { PartHead } from './part-head.tsx';

/** What every venue pays for one size, beside each other, and how far each is from the FX rate. */
export function Answers({ numbers }: { numbers: LandingNumbers | NoNumbers }) {
  const loaded = typeof numbers === 'string' ? undefined : numbers;
  const { base, quote } = loaded?.pair ?? FIRST_PAIR;
  const venues = loaded?.main.venues.toSorted((a, b) => byVenue(a.venue, b.venue)) ?? [];
  const best = bestOf(venues)?.venue;
  const fair = loaded === undefined || loaded.state === PairState.Unknown ? null : loaded.fair;

  return (
    <section className={`${ROOM} ${PART}`}>
      <PartHead title={answersTitle(loaded?.main.amount ?? DEFAULT_SIZE, base.code, numbers === 'loading' ? FIRST_VENUES.length : venues.length)} note={answersNote(numbers, quote.code)} />
      <AnswersWide venues={venues} state={loaded?.state} fair={fair} best={best} token={quote.code} loading={numbers === 'loading'} />
      {numbers === 'loading' ? <Card className="relative mt-6 h-[356px] md:hidden"><FxLine lit={false} loading y={98} className="inset-x-4" /></Card> : null}
      {loaded === undefined ? null : (
        <Card className="mt-6 p-4 md:hidden">
          <OneSize answer={loaded.main} limitBps={DEFAULT_LIMIT_BPS} fair={fair} best={best} past={`Past a limit of ${percentOf(DEFAULT_LIMIT_BPS)}`} />
          {fair === null ? null : (
            <Facts
              className="mt-4 gap-4 border-0 border-t border-solid border-outline-low pt-4"
              facts={venues.flatMap(({ venue, amount_out: paid }) => (paid === null ? [] : [{
                name: `On ${venueName(venue)}`,
                value: <span className="flex items-center gap-2"><VenueMark venue={venue} />{gapAmount(fair, paid, quote.code)}</span>,
              }]))}
            />
          )}
        </Card>
      )}
    </section>
  );
}

export async function MeasuredAnswers({ landing }: { landing: Landing }) {
  return <Answers numbers={(await landing) ?? 'failed'} />;
}
