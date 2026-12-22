import { readLatestRun } from '../../../../limits/latest-run.ts';
import { setAsked } from '../../../../limits/set-address.ts';
import { SetLimitPage } from '../../../../limits/set-limit-page.tsx';
import type { PageQuery } from '../../../../view/view.types.ts';

/** The page does not wait for the rates: a limit can be set without them. */
export default async function SetLimit({ searchParams }: { searchParams: PageQuery }) {
  const asked = setAsked(await searchParams);

  return <SetLimitPage key={`${asked.direction} ${asked.amount}`} asked={asked} run={readLatestRun(asked.direction)} />;
}
