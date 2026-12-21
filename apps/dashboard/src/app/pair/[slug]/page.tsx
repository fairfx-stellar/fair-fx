import { notFound } from 'next/navigation';
import { Group } from '../../../anthing/components/group/group';
import { readRates } from '../../../api/index.ts';
import { PairState, pairStateOf, percentOf, swapTokens } from '../../../display/index.ts';
import { directionOptions, limitOptions } from '../../../view/choices.ts';
import { Choice } from '../../../view/choice.tsx';
import { FxRate } from '../../../view/fx-rate.tsx';
import { LoadFailed } from '../../../view/load-failed.tsx';
import { PageHead } from '../../../view/page-head.tsx';
import { Page } from '../../../view/page.tsx';
import { PairNotice } from '../../../view/pair-notice.tsx';
import { readPairOf } from '../../../view/pair-of.ts';
import { directionParam, limitParam } from '../../../view/params.ts';
import { VenueMatrix } from '../../../view/venue-matrix.tsx';
import type { PageQuery } from '../../../view/view.types.ts';

/** One pair: what every venue pays at every size of the ladder, in the latest run. */
export default async function PairPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: PageQuery }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const direction = directionParam(query['direction']);
  const limit = limitParam(query['limit']);
  const found = await readPairOf(slug).catch(() => null);
  if (found === undefined) {
    notFound();
  }

  const answers =
    found === null ? null : await Promise.all(found.ladder.map((size) => readRates(found.pair.pair, direction, size))).catch(() => null);
  if (found === null || answers === null) {
    return <LoadFailed what="This pair" />;
  }

  const [first] = answers;
  const state = first === undefined ? PairState.Unknown : pairStateOf(first);
  const { input, output } = swapTokens(found.pair, direction);

  return (
    <Page>
      <PageHead title={found.pair.pair} runTime={first?.run_time}>
        <Choice label="Direction" param="direction" options={directionOptions(found.pair)} value={direction} />
        <Choice label="Limit" param="limit" options={limitOptions()} value={String(limit)} />
      </PageHead>
      <PairNotice state={state} />
      <FxRate reference={first?.reference ?? null} />
      <Group title="Every venue, every size" note={`What each venue pays for ${input}, against the FX rate, coloured at ${percentOf(limit)}`}>
        <VenueMatrix answers={answers} limitBps={limit} pair={state} input={input} output={output} />
      </Group>
    </Page>
  );
}
