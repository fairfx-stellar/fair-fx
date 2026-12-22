import { historyWindows, readHistory, readRates } from '../../../../../api/index.ts';
import { byVenue, DEFAULT_SIZE, formatAmount, percentOf, rangeWords, swapTokens } from '../../../../../display/index.ts';
import { BUCKET_WORDS, closedSpans, historyChart, RANGE_MS, shownDomain, summarize, valueDomain } from '../../../../../history/index.ts';
import { Card } from '../../../../../view/card.tsx';
import { CardHead } from '../../../../../view/card-head.tsx';
import { directionOptions, rangeOptions, sizeOptions } from '../../../../../view/choices.ts';
import { Choice } from '../../../../../view/choice.tsx';
import { Freshness } from '../../../../../view/freshness.tsx';
import { HistoryChart } from '../../../../../view/history-chart.tsx';
import { HistorySummary, SUMMARIES, SummariesTitle } from '../../../../../view/history-summary.tsx';
import { HistoryTable } from '../../../../../view/history-table.tsx';
import { LimitChoice } from '../../../../../view/limit-choice.tsx';
import { OVER_TIME, OverTimeFoot, OverTimeTitle } from '../../../../../view/over-time.tsx';
import { PageFailed } from '../../../../../view/page-failed.tsx';
import { PageFrame } from '../../../../../view/page-frame.tsx';
import { readPairOf } from '../../../../../view/pair-of.ts';
import { directionParam, limitParam, rangeParam, sizeParam } from '../../../../../view/params.ts';
import type { PageQuery } from '../../../../../view/view.types.ts';

/** One pair over time: each venue against the FX rate at one size, over a day, a week or a month. */
export default async function HistoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: PageQuery }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const direction = directionParam(query['direction']);
  const limit = limitParam(query['limit']);
  const range = rangeParam(query['range']);
  const now = new Date();
  const loaded = await readPairOf(slug)
    .then(async (found) => {
      if (found === undefined) {
        return undefined;
      }

      const { pair, ladder } = found;
      const size = sizeParam(query['size'], ladder, DEFAULT_SIZE);
      const latest = await readRates(pair.pair, direction, size);
      const venues = latest.venues.map((rate) => rate.venue).toSorted(byVenue);
      const histories = await Promise.all(
        venues.map(async (venue) => ({ venue, points: await readHistory({ pair: pair.pair, direction, venue, amount: size }, RANGE_MS[range], now) })),
      );

      return { pair, ladder, size, histories };
    })
    .catch(() => undefined);
  if (loaded === undefined) {
    return <PageFailed title="History" what="This history" />;
  }

  const { pair, ladder, size, histories } = loaded;
  const windows = historyWindows(now, RANGE_MS[range]);
  const [fromMs, toMs] = [Date.parse(windows[0].from), Date.parse(windows[windows.length - 1].to)];
  const chart = historyChart(range, fromMs, toMs, histories);
  const domain = shownDomain(chart.lines, limit);
  const cut = domain[0] > valueDomain(chart.lines, limit)[0] ? ` A line that leaves the bottom is over ${percentOf(domain[0])} less.` : '';
  const { input } = swapTokens(pair, direction);
  const amount = `${formatAmount(size)} ${input}`;

  return (
    <PageFrame
      title="History"
      status={<Freshness tone="fresh" words={`Mainnet, ${rangeWords(fromMs, toMs)}`} />}
      choices={
        <>
          <Choice label="Direction" param="direction" options={directionOptions(pair)} value={direction} />
          <div className="max-md:hidden"><Choice label="Size of the swap" param="size" options={sizeOptions(ladder, input)} value={size} menu /></div>
          <Choice label="Range" param="range" options={rangeOptions()} value={range} />
        </>
      }>
      <Card className={OVER_TIME}>
        <CardHead
          title={<OverTimeTitle amount={amount} />}
          note={<span className="max-md:hidden">{`${BUCKET_WORDS[range]} Above the green line a venue paid more than the FX rate.${cut}`}</span>}>
          <div className="max-md:hidden"><LimitChoice limitBps={limit} /></div>
          <div className="md:hidden"><Choice label="Size of the swap" param="size" options={sizeOptions(ladder, input)} value={size} menu /></div>
        </CardHead>
        <HistoryChart
          chart={chart}
          closed={closedSpans(histories[0]?.points ?? [])}
          domain={domain}
          limitBps={limit}
          range={range}
          label={`What each venue paid for ${amount} against the FX rate, over the range. The table at the end of the page has every point.`}
        />
        <OverTimeFoot limitBps={limit}>{`Slide a finger over the lines to read them. ${BUCKET_WORDS[range]}${cut}`}</OverTimeFoot>
      </Card>
      <div className={SUMMARIES}>
        <SummariesTitle limitBps={limit} />
        {histories.map(({ venue, points }) => (
          <HistorySummary key={venue} summary={summarize(venue, points, limit)} limitBps={limit} />
        ))}
      </div>
      <HistoryTable chart={chart} />
    </PageFrame>
  );
}
