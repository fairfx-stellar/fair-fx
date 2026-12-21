'use client';

import { QUOTES_NOTE } from '@fair-fx/api-schema';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Row, Rows } from '../anthing/components/row/row';
import { Split } from '../anthing/layouts/split/split';
import type { NavPage } from './view.types.ts';

/** The sidebar of pages and the page that is open, with the note every page carries. */
export function Shell({ pages, more, children }: { pages: readonly NavPage[]; more: readonly NavPage[]; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const current = [...pages, ...more].find((page) => page.href === path);

  // On a phone the sidebar gives way to the page that is opened from it.
  useEffect(() => setOpen(true), [path]);

  const rows = (label: string, list: readonly NavPage[]) => (
    <Rows label={label}>
      {list.map((page) => (
        <Row
          key={page.href}
          title={page.title}
          href={page.href}
          selected={page.href === path}
          onClick={(event: MouseEvent<HTMLElement>) => {
            // A click with a key held opens a new tab, as a link does.
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
              return;
            }

            event.preventDefault();
            setOpen(true);
            router.push(page.href);
          }}
        />
      ))}
    </Rows>
  );

  return (
    <Split
      variant="nav"
      ground
      listLabel="Pages"
      list={
        <div className="grid grid-cols-1 gap-5">
          <p className="m-0 -mb-3 px-3 text-title leading-[1.6] font-title">FairFX</p>
          {rows('Pages', pages)}
          {rows('More', more)}
        </div>
      }
      detailLabel={current?.title ?? 'FairFX'}
      open={open}
      onBack={() => setOpen(false)}
      backLabel="Pages"
    >
      {children}
      <footer className="mx-auto box-border w-full max-w-[1240px] px-6 pb-6 text-caption leading-normal text-pretty text-ink-2 @max-[960px]/split:px-5 @max-[640px]/split:px-4">
        {QUOTES_NOTE} Each stablecoin is taken at its currency: 1 USDC as 1 USD, 1 EURC as 1 EUR. FairFX
        measures; it does not promise a rate.
      </footer>
    </Split>
  );
}
