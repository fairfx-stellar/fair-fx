'use client';

import { useSearchParams } from 'next/navigation';
import { type ComponentType, Suspense } from 'react';
import { type Asked, askedOf } from './params.ts';

/** `Page` with the choices of the address. */
export function FromAddress({ page: Page }: { page: ComponentType<Asked> }) {
  return <Page {...askedOf(useSearchParams())} />;
}

/**
 * A loading page. The server sends it before it knows the address, so it starts with the first choices, and
 * takes those of the address as soon as the browser reads them.
 */
export function LoadingFor({ page: Page }: { page: ComponentType<Asked> }) {
  return (
    <Suspense fallback={<Page {...askedOf(new URLSearchParams())} />}>
      <FromAddress page={Page} />
    </Suspense>
  );
}
