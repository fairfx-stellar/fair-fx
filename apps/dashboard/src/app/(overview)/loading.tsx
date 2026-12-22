import { Suspense } from 'react';
import { LoadingOverview } from '../../view/loading-overview.tsx';
import { LoadingPage } from '../../view/loading-page.tsx';

/** The choices are read from the address, which a build does not have: there the plain shapes stand in. */
export default function OverviewLoading() {
  return (
    <Suspense fallback={<LoadingPage title="Overview" cards={[200, 460]} />}>
      <LoadingOverview />
    </Suspense>
  );
}
