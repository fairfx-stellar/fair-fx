import { Fragment } from 'react';
import { CodeCard } from './code-card.tsx';
import { Block } from './doc-blocks.tsx';
import type { DocPage } from './docs.types.ts';
import { NextPages } from './next-pages.tsx';

/** The room for the names of a list: narrow beside an example, wider over the whole page. */
const NAMES = { beside: 'grid-cols-[minmax(90px,auto)_minmax(0,1fr)]', alone: 'grid-cols-[minmax(140px,auto)_minmax(0,1fr)]' } as const;

/**
 * One page of the documentation. A wide screen has the request and its answer beside the text; a phone has
 * everything under each other, the request before the parameters and the answer after them.
 */
export function Article({ page }: { page: DocPage }) {
  const { title, lead, endpoint, blocks, aside } = page;
  const names = aside === undefined ? NAMES.alone : NAMES.beside;

  return (
    <div className="flex min-w-0 flex-1 items-start gap-4 max-xl:flex-col max-xl:items-stretch max-md:gap-3">
      <article className="box-border flex min-w-0 flex-1 flex-col gap-5 rounded-card bg-surface-1 p-6 max-md:contents md:max-xl:flex-none">
        <header className="grid gap-2 max-md:pt-3 max-md:pb-1">
          <h2 className="m-0 font-neon text-figure font-normal text-balance break-words max-md:text-title">{title}</h2>
          {endpoint === undefined ? null : (
            <p className="m-0 flex flex-wrap items-center gap-3">
              <span className="flex h-[28px] items-center rounded-chip bg-surface-3 px-3 text-[13px] font-medium">GET</span>
              <code className="font-mono text-lead">{endpoint}</code>
            </p>
          )}
          <p className="m-0 max-w-[960px] text-lead text-pretty text-ink-2">{lead}</p>
        </header>
        {blocks.map((block, at) => (
          <Fragment key={at}>
            {aside?.[at] === undefined ? null : <div className="md:hidden"><CodeCard sample={aside[at]} /></div>}
            <Block block={block} names={names} />
          </Fragment>
        ))}
      </article>
      {aside === undefined ? null : (
        <div className="flex w-[440px] shrink-0 flex-col gap-4 max-xl:w-auto max-md:hidden">
          {aside.map((sample) => <CodeCard key={sample.title} sample={sample} />)}
        </div>
      )}
      <NextPages slug={page.slug} />
    </div>
  );
}
