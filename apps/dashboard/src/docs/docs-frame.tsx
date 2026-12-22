'use client';

import { useParams, useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { PageFrame } from '../view/page-frame.tsx';
import { ContentsList } from './contents-list.tsx';
import { ContentsSheet } from './contents-sheet.tsx';
import { DOCS_PATH } from './docs.constants.ts';
import type { DocEntry } from './docs.types.ts';
import { DocsSearch } from './docs-search.tsx';
import { findDocs } from './search.ts';

/** What stays while a reader goes from page to page: the title, the search and the contents, with the open page marked. */
export function DocsFrame({ entries, version, children }: { entries: readonly DocEntry[]; version: string; children: ReactNode }) {
  const router = useRouter();
  const { slug } = useParams<{ slug?: string }>();
  const [query, setQuery] = useState('');
  const openFirst = () => {
    const [first] = query.trim() === '' ? [] : findDocs(entries, query);
    if (first !== undefined) {
      router.push(`${DOCS_PATH}/${first.slug}`);
    }

    return first !== undefined;
  };

  return (
    <PageFrame
      title="Docs"
      phone="alone"
      status={<p className="m-0 text-ink-2">Version {version}</p>}
      choices={
        <>
          <div className="w-[280px] max-lg:w-[220px] max-md:hidden"><DocsSearch query={query} onSearch={setQuery} onOpen={openFirst} /></div>
          <ContentsSheet entries={entries} slug={slug} query={query} onSearch={setQuery} onOpen={openFirst} />
        </>
      }>
      <div className="flex items-start gap-4 max-md:contents">
        <nav aria-label="Contents of the documentation" className="sticky top-4 box-border max-h-[calc(100dvh-32px)] w-[232px] shrink-0 overflow-y-auto rounded-card bg-surface-1 px-4 pt-3 pb-5 max-lg:w-[200px] max-lg:px-2 max-md:hidden">
          <ContentsList entries={entries} query={query} slug={slug} />
        </nav>
        {children}
      </div>
    </PageFrame>
  );
}
