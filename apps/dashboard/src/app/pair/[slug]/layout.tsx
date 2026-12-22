import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { readPairOf } from '../../../view/pair-of.ts';

/**
 * The pages of one pair. A pair the collector does not quote is answered here with a 404, before the grey
 * shapes of a loading page are sent with a 200. When the API gives no answer, the page itself says so.
 */
export default async function PairLayout({ params, children }: { params: Promise<{ slug: string }>; children: ReactNode }) {
  const { slug } = await params;
  const found = await readPairOf(slug).catch(() => null);
  if (found === undefined) {
    notFound();
  }

  return children;
}
