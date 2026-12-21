import { notFound } from 'next/navigation';
import { Group } from '../../../../anthing/components/group/group';
import { historyWindows, readHistory, readRates } from '../../../../api/index.ts';
import { byVenue, formatAmount, percentOf, swapTokens } from '../../../../display/index.ts';
import { BUCKET_WORDS, DEFAULT_HISTORY_SIZE, historyChart, RANGE_MS, summarize } from '../../../../history/index.ts';
import { directionOptions, limitOptions, rangeOptions, sizeOptions } from '../../../../view/choices.ts';
import { Choice } from '../../../../view/choice.tsx';
import { HistoryChart } from '../../../../view/history-chart.tsx';
import { HistorySummary } from '../../../../view/history-summary.tsx';
import { HistoryTable } from '../../../../view/history-table.tsx';
import { LoadFailed } from '../../../../view/load-failed.tsx';
import { PageHead } from '../../../../view/page-head.tsx';
import { Page } from '../../../../view/page.tsx';
import { readPairOf } from '../../../../view/pair-of.ts';
import { directionParam, limitParam, rangeParam, sizeParam } from '../../../../view/params.ts';
import type { PageQuery } from '../../../../view/view.types.ts';

/** One pair over time: each venue against the FX rate at one size, over a day, a week or a month. */
export default async function HistoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: PageQuery }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const direction = directionParam(query['direction']);
  const limit = limitParam(query['limit']);
  const range = rangeParam(query['range']);
  const found = await readPairOf(slug).catch(() => null);
  if (found === undefined) {
    notFound();
  }

  if (found === null) {
    return <LoadFailed what="This history" />;
  }

  const { pair, ladder } = found;
  const size = sizeParam(query['size'], ladder, DEFAULT_HISTORY_SIZE);
  const now = new Date();
  const windows = historyWindows(now, RANGE_MS[range]);
  const histories = await readRates(pair.pair, direction, size)
    .then((latest) => {
      const venues = latest.venues.map((rate) => rate.venue).toSorted(byVenue);

      return Promise.all(venues.map(async (venue) => ({ venue, points: await readHistory({ pair: pair.pair, direction, venue, amount: size }, RANGE_MS[range], now) })));
    })
    .catch(() => null);
  if (histories === null) {
    return <LoadFailed what="This history" />;
  }

  const fromMs = Date.parse(windows[0]?.from ?? now.toISOString());
  const toMs = Date.parse(windows.at(-1)?.to ?? now.toISOString());
  const chart = historyChart(range, fromMs, toMs, histories);
  const { input } = swapTokens(pair, direction);
  const amount = `${formatAmount(size)} ${input}`;

  return (
    <Page>
      <PageHead title={`${pair.pair} over time`}>
        <Choice label="Range" param="range" options={rangeOptions()} value={range} />
        <Choice label="Size" param="size" options={sizeOptions(ladder, input)} value={size} menu />
        <Choice label="Direction" param="direction" options={directionOptions(pair)} value={direction} />
        <Choice label="Limit" param="limit" options={limitOptions()} value={String(limit)} />
      </PageHead>
      <Group title={`${amount} against the FX rate`} note={`Above zero a venue paid more than the FX rate, below it less. ${BUCKET_WORDS[range]}`} padded>
        <HistoryChart chart={chart} limitBps={limit} range={range} label={`What each venue paid for ${amount} against the FX rate, over the range. The table below has every point.`} />
      </Group>
      <Group title={`Within ${percentOf(limit)}, run by run`} note="From every run in the range, not the points of the chart">
        <HistorySummary summaries={histories.map(({ venue, points }) => summarize(venue, points, limit))} limitBps={limit} />
      </Group>
      <HistoryTable chart={chart} />
    </Page>
  );
}
