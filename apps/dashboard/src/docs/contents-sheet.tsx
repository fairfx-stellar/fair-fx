'use client';

import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../anthing/components/dialog/dialog';
import { Icon } from '../view/icon.tsx';
import { ContentsList } from './contents-list.tsx';
import type { DocEntry } from './docs.types.ts';
import { DocsSearch } from './docs-search.tsx';

interface ContentsSheetProps {
  readonly entries: readonly DocEntry[];
  readonly slug: string | undefined;
  readonly query: string;
  readonly onSearch: (query: string) => void;
  /** Opens the first page that is found, and says whether there was one. */
  readonly onOpen: () => boolean;
}

/** What a phone has in the place of the contents beside the page: a button that says where you are, and a sheet with all of them. */
export function ContentsSheet({ entries, slug, query, onSearch, onOpen }: ContentsSheetProps) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const here = entries.find((entry) => entry.slug === slug);
  const close = () => {
    setOpen(false);
    onSearch('');
  };

  // The dialog gives the focus to its first control, the search, and a phone would cover the contents with its keys.
  useEffect(() => {
    if (open) {
      list.current?.querySelector<HTMLElement>('[aria-current]')?.focus();
    }
  }, [open]);

  return (
    <div className="[--anth-solid:var(--color-surface-2)] md:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="box-border flex h-[48px] w-full cursor-pointer items-center gap-3 rounded-full border-0 bg-surface-2 px-4 font-[inherit] text-body font-medium text-ink focus-visible:outline-2 focus-visible:outline-ink">
        <Icon name="toc" className="text-ink-2" />
        {here === undefined ? 'Contents' : `${here.group}, ${here.title}`}
        <Icon name="keyboard_arrow_down" className="ml-auto text-ink-2" />
      </button>
      <div className="contents [&_.anth-dialog-content]:px-4! [&_.anth-dialog-content]:pb-4! [&_footer]:hidden! [&_header]:pb-0! [&_header_h2]:absolute! [&_header_h2]:opacity-0!">
        <Dialog open={open} onClose={close} title="Contents of the documentation" actions={null}>
          <DocsSearch query={query} onSearch={onSearch} onOpen={() => onOpen() && close()} />
          <div ref={list} className="pt-1 text-ink"><ContentsList entries={entries} query={query} slug={slug} onChoose={close} /></div>
        </Dialog>
      </div>
    </div>
  );
}
