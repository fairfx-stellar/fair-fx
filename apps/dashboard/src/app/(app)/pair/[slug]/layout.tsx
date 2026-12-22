import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { FIRST_PAIR, pairSlug } from '../../../../display/index.ts';
import { readPairOf } from '../../../../view/pair-of.ts';

/**
 * The pages of one pair. A pair the collector does not quote is answered here with a 404, before the grey
 * shapes of a loading page are sent with a 200. When the API gives no answer, the page itself says so. The
 * pair the menu leads to is known, so its pages do not wait here.
 */
export default async function PairLayout({ params, children }: { params: Promise<{ slug: string }>; children: ReactNode }) {
  const { slug } = await params;
  const found = slug === pairSlug(FIRST_PAIR.pair) ? null : await readPairOf(slug).catch(() => null);
  if (found === undefined) {
    notFound();
  }

  return children;
}
