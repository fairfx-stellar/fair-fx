import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '../../../../docs/article.tsx';
import { DOC_PAGES, docPage } from '../../../../docs/docs-index.ts';

interface DocParams {
  readonly params: Promise<{ slug: string }>;
}

/** Every page is built once: nothing in it changes until the next version. */
export const dynamicParams = false;

export function generateStaticParams() {
  return DOC_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: DocParams): Promise<Metadata> {
  const page = docPage((await params).slug);

  return page === undefined ? {} : { title: `${page.title}, FairFX docs`, description: page.lead };
}

/** One page of the documentation. */
export default async function DocsSlugPage({ params }: DocParams) {
  const page = docPage((await params).slug);
  if (page === undefined) {
    notFound();
  }

  return <Article page={page} />;
}
