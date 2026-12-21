import { Group } from '../anthing/components/group/group';
import { readPairs, readRates, readSafeSize } from '../api/index.ts';
import { bestAndWorst, formatAmount, OVERVIEW_SIZES, pairSlug, pairStateOf, swapTokens } from '../display/index.ts';
import { directionOptions, limitOptions } from '../view/choices.ts';
import { Choice } from '../view/choice.tsx';
import { FactsTable } from '../view/facts-table.tsx';
import { FxRate } from '../view/fx-rate.tsx';
import { LoadFailed } from '../view/load-failed.tsx';
import { PageHead } from '../view/page-head.tsx';
import { Cards, Page, Wide } from '../view/page.tsx';
import { PairNotice } from '../view/pair-notice.tsx';
import { directionParam, limitParam } from '../view/params.ts';
import { SafeSizes } from '../view/safe-sizes.tsx';
import { VenueJudged } from '../view/venue-judged.tsx';
import type { PageQuery } from '../view/view.types.ts';

/** The first page: the FX rate, who pays the most and the least at three sizes, and the safe size. */
export default async function OverviewPage({ searchParams }: { searchParams: PageQuery }) {
  const query = await searchParams;
  const direction = directionParam(query['direction']);
  const limit = limitParam(query['limit']);
  const loaded = await readPairs()
    .then(async ({ pairs, ladder }) => {
      const [pair] = pairs;
      if (pair === undefined) {
        return undefined;
      }

      const [safeSize, ...rates] = await Promise.all([
        readSafeSize(pair.pair, direction, limit),
        ...OVERVIEW_SIZES.map((size) => readRates(pair.pair, direction, size)),
      ]);

      return { pair, ladder, safeSize, rates };
    })
    .catch(() => undefined);
  if (loaded === undefined) {
    return <LoadFailed what="The overview" />;
  }

  const { pair, ladder, safeSize, rates } = loaded;
  const [first] = rates;
  const state = pairStateOf(safeSize);
  const { input, output } = swapTokens(pair, direction);

  return (
    <Page>
      <PageHead title={pair.pair} runTime={safeSize.run_time}>
        <Choice label="Direction" param="direction" options={directionOptions(pair)} value={direction} />
        <Choice label="Limit" param="limit" options={limitOptions()} value={String(limit)} />
      </PageHead>
      <PairNotice state={state} />
      <Cards>
        <Wide>
          <FxRate reference={first?.reference ?? null} />
        </Wide>
        <Group title="By size" note={`Who pays the most and the least for ${input}, against the FX rate`}>
          <FactsTable
            label="Best and worst venue by size"
            nameColumn="Size"
            columns={[
              { id: 'best', name: 'Pays most', narrow: 'fact', lead: 'Most' },
              { id: 'worst', name: 'Pays least', narrow: 'detail', lead: 'Least' },
            ]}
            rows={rates.map((answer) => {
              const ranked = bestAndWorst(answer.venues);
              const judged = { limitBps: limit, pair: state, output };

              return {
                id: answer.amount,
                name: `${formatAmount(answer.amount)} ${input}`,
                cells: ranked
                  ? [<VenueJudged key="best" rate={ranked.best} {...judged} />, <VenueJudged key="worst" rate={ranked.worst} {...judged} />]
                  : ['No route', 'No route'],
              };
            })}
          />
        </Group>
        <SafeSizes
          answer={safeSize}
          pair={state}
          token={input}
          smallest={ladder[0] ?? '0'}
          historyOf={(size) => `/pair/${pairSlug(pair.pair)}/history?${new URLSearchParams({ size, direction, limit: String(limit) })}`}
        />
      </Cards>
    </Page>
  );
}
