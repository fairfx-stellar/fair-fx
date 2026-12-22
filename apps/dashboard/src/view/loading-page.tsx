'use client';

import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { Card } from './card.tsx';
import { Freshness } from './freshness.tsx';
import { PageFrame } from './page-frame.tsx';

/** A page while its numbers are read: its title, and grey shapes as high as its cards. No light, no numbers. */
export function LoadingPage({ title, cards }: { title: string; cards: readonly number[] }) {
  return (
    <PageFrame title={title} status={<Freshness tone="loading" words="Reading the latest run" />}>
      {cards.map((height, at) => (
        <Card key={at}>
          <div className="grid content-start gap-3" style={{ height }} aria-hidden="true">
            <Skeleton width={216} />
            <Skeleton shape="title" width="min(300px, 100%)" />
            <Skeleton width={220} />
          </div>
        </Card>
      ))}
    </PageFrame>
  );
}
