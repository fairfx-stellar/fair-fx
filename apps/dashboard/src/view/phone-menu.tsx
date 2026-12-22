'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Dialog } from '../anthing/components/dialog/dialog';
import { Icon } from './icon.tsx';
import type { MenuLink } from './view.types.ts';

const ROW = '-mx-2 flex min-h-[68px] items-center gap-4 rounded-box px-2 text-body text-ink no-underline hover:bg-layer-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink';

/** What a phone keeps behind the button on top: the pages that are not tabs, and what leaves the dashboard. */
export function PhoneMenu({ links }: { links: readonly MenuLink[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="[--anth-solid:var(--color-surface-2)]">
      <button
        type="button"
        aria-label="Menu"
        aria-haspopup="dialog"
        className="flex size-[48px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink"
        onClick={() => setOpen(true)}>
        <Icon name="menu" size={24} />
      </button>
      <Dialog open={open} onClose={close} title="More" actions={<p className="m-0 px-2 text-caption text-ink-2">Quotes, not executed trades.</p>}>
        <ul className="m-0 list-none p-0">
          {links.map(({ title, text, href, icon, page = false }) => {
            const row = (
              <>
                <Icon name={icon} size={24} />
                <span className="grid flex-1">
                  <span className="font-medium">{title}</span>
                  <span className="text-ink-2">{text}</span>
                </span>
                <Icon name="keyboard_arrow_right" size={24} />
              </>
            );

            return <li key={href}>{page ? <Link href={href} className={ROW} onClick={close}>{row}</Link> : <a href={href} className={ROW} onClick={close}>{row}</a>}</li>;
          })}
        </ul>
      </Dialog>
    </div>
  );
}
