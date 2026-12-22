import Link from 'next/link';
import { Icon } from './icon.tsx';
import type { NavPage } from './view.types.ts';

const PILL = 'flex h-[32px] w-[56px] items-center justify-center rounded-full group-hover:bg-layer-hover group-focus-visible:outline-2 group-focus-visible:outline-ink';

/** One page in the rail: its icon in a pill, lit when the page is open, and its name. */
export function RailItem({ page, on }: { page: NavPage; on: boolean }) {
  return (
    <Link
      href={page.href}
      aria-current={on ? 'page' : undefined}
      className={`group flex h-[56px] w-[80px] flex-col items-center justify-center gap-1 text-caption font-medium no-underline outline-none ${on ? 'text-ink' : 'text-ink-2'}`}>
      <span className={`${PILL} ${on ? 'bg-picked text-accent' : ''}`}>
        <Icon name={page.icon} size={24} strong={on} />
      </span>
      {page.title}
    </Link>
  );
}
