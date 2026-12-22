import { readPairs, readRates, readSafeSize } from '../../../api/index.ts';
import { bestOf, byVenue, clockTime, DEFAULT_SIZE, formatAmount, fxAmount, PairState, pairStateOf, RATE_DIGITS, swapTokens } from '../../../display/index.ts';
import { ANSWER, ANSWER_PARTS, ANSWER_PICTURE } from '../../../view/answer.constants.ts';
import { BestAnswer } from '../../../view/best-answer.tsx';
import { Card } from '../../../view/card.tsx';
import { CardHead } from '../../../view/card-head.tsx';
import { directionOptions } from '../../../view/choices.ts';
import { Choice } from '../../../view/choice.tsx';
import { LimitChoice } from '../../../view/limit-choice.tsx';
import { OneSize } from '../../../view/one-size.tsx';
import { PageFailed } from '../../../view/page-failed.tsx';
import { PageFrame } from '../../../view/page-frame.tsx';
import { PairNotice } from '../../../view/pair-notice.tsx';
import { directionParam, limitParam, sizeParam } from '../../../view/params.ts';
import { RunFreshness } from '../../../view/run-freshness.tsx';
import { SizeChart } from '../../../view/size-chart.tsx';
import { SizeKey } from '../../../view/size-key.tsx';
import { SwapLink } from '../../../view/swap-link.tsx';
import type { PageQuery } from '../../../view/view.types.ts';

/** The first page: the most a swap gets and how fair that is, then what each venue pays as the swap grows. */
export default async function OverviewPage({ searchParams }: { searchParams: PageQuery }) {
  const query = await searchParams;
  const direction = directionParam(query['direction']);
  const limit = limitParam(query['limit']);
  const loaded = await readPairs()
    .then(async ({ pairs: [pair], ladder }) => {
      const [safeSize, ...rates] = await Promise.all([readSafeSize(pair.pair, direction, limit), ...ladder.map((rung) => readRates(pair.pair, direction, rung))]);

      return { pair, ladder, safeSize, rates };
    })
    .catch(() => undefined);
  const size = sizeParam(query['size'], loaded?.ladder ?? [], DEFAULT_SIZE);
  const answer = loaded?.rates.find((rate) => rate.amount === size) ?? loaded?.rates[0];
  if (loaded === undefined || answer === undefined) {
    return <PageFailed title="Overview" what="The rates" />;
  }

  const { pair, ladder, safeSize, rates } = loaded;
  const lit = pairStateOf(answer) !== PairState.Unknown;
  const tokens = swapTokens(pair, direction);
  const best = bestOf(answer.venues)?.venue;
  const rows = [...new Set(rates.flatMap((rate) => rate.venues.map(({ venue }) => venue)))].toSorted(byVenue).map((venue) => ({
    venue,
    gaps: rates.map((rate) => rate.venues.find((candidate) => candidate.venue === venue)?.shortfall_bps ?? null),
    safeSize: safeSize.venues.find((candidate) => candidate.venue === venue)?.safe_size ?? '0',
  }));
  const rate = answer.reference === null ? '' : `, 1 ${answer.reference.symbol} = ${formatAmount(answer.reference.rate, RATE_DIGITS)} USD`;
  const safeWords = (size: string) => {
    if (!lit) {
      return 'Not judged';
    }

    return size === '0' ? 'No safe size' : `${formatAmount(size)} ${tokens.input}`;
  };

  const note = lit ? `The green line is the FX rate${rate}. Pick a size to see it above.` : `The last run, at ${clockTime(answer.run_time)}. Its lines are not lit, since it cannot be judged.`;

  return (
    <PageFrame title="Overview" status={<RunFreshness stamp={answer} />} choices={<Choice label="Direction" param="direction" options={directionOptions(pair)} value={direction} />}>
      <PairNotice stamp={answer} />
      <Card label="The most you get" className={ANSWER}>
        <div className={ANSWER_PARTS}>
          <BestAnswer answer={answer} tokens={tokens} />
          <SwapLink swap={lit && best !== undefined ? { direction, amount: answer.amount } : undefined} />
          <div className={ANSWER_PICTURE}>
            <OneSize answer={answer} limitBps={limit} fair={fxAmount(pair, direction, answer.amount, answer.reference)} best={best} />
          </div>
        </div>
      </Card>
      <Card className="flex flex-1 flex-col gap-3 px-6 pt-[20px] pb-5 max-md:p-4">
        <CardHead title="The larger the swap, the less you get" note={note}>
          <div className="@max-[780px]/card:hidden"><LimitChoice limitBps={limit} /></div>
        </CardHead>
        <SizeChart rows={rows} ladder={ladder} size={answer.amount} limitBps={limit} lit={lit} best={best} />
        <SizeKey venues={rows.map(({ venue, safeSize: size }) => ({ venue, size: safeWords(size) }))} limitBps={limit} faded={!lit} />
      </Card>
    </PageFrame>
  );
}
