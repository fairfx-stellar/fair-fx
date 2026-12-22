import { readRates, readSafeSize } from '../../../../../api/index.ts';
import { fxAmount, swapTokens } from '../../../../../display/index.ts';
import { Card } from '../../../../../view/card.tsx';
import { CardHead } from '../../../../../view/card-head.tsx';
import { directionOptions } from '../../../../../view/choices.ts';
import { Choice } from '../../../../../view/choice.tsx';
import { CompareTable } from '../../../../../view/compare-table.tsx';
import { COMPARE } from '../../../../../view/table.constants.ts';
import { LimitChoice } from '../../../../../view/limit-choice.tsx';
import { PageFailed } from '../../../../../view/page-failed.tsx';
import { PageFrame } from '../../../../../view/page-frame.tsx';
import { PairNotice } from '../../../../../view/pair-notice.tsx';
import { readPairOf } from '../../../../../view/pair-of.ts';
import { directionParam, limitParam } from '../../../../../view/params.ts';
import { RunFreshness } from '../../../../../view/run-freshness.tsx';
import type { PageQuery } from '../../../../../view/view.types.ts';

/** One pair: what every venue pays at every size of the ladder, in the latest run. */
export default async function ComparePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: PageQuery }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const direction = directionParam(query['direction']);
  const limit = limitParam(query['limit']);
  const loaded = await readPairOf(slug)
    .then(async (found) => {
      if (found === undefined) {
        return undefined;
      }

      const { pair, ladder } = found;
      const [safeSize, ...answers] = await Promise.all([readSafeSize(pair.pair, direction, limit), ...ladder.map((size) => readRates(pair.pair, direction, size))]);

      return { pair, safeSize, answers };
    })
    .catch(() => undefined);
  const [first] = loaded?.answers ?? [];
  if (loaded === undefined || first === undefined) {
    return <PageFailed title="Compare" what="The rates" />;
  }

  const { pair, safeSize, answers } = loaded;

  return (
    <PageFrame title="Compare" status={<RunFreshness stamp={first} />} choices={
        <>
          <Choice label="Direction" param="direction" options={directionOptions(pair)} value={direction} />
          <div className="pt-1 md:hidden"><LimitChoice limitBps={limit} title="Your limit" /></div>
        </>
      }>
      <PairNotice stamp={first} />
      <Card className={COMPARE}>
        <div className="grid min-h-[56px] items-center max-md:hidden">
          <CardHead title="What every venue pays, at every size">
            <LimitChoice limitBps={limit} />
          </CardHead>
        </div>
        <CompareTable
          answers={answers}
          fair={answers.map((answer) => fxAmount(pair, direction, answer.amount, answer.reference))}
          safeSizes={safeSize.venues}
          limitBps={limit}
          tokens={swapTokens(pair, direction)}
        />
      </Card>
    </PageFrame>
  );
}
