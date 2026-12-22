import Link from 'next/link';
import { RailPill } from './rail-pill.tsx';
import type { NavPage } from './view.types.ts';

/** One page in the rail: its icon in a pill, lit when the page is open, and its name. */
export function RailItem({ page, on }: { page: NavPage; on: boolean }) {
  return (
    <Link
      href={page.href}
      aria-current={on ? 'page' : undefined}
      className={`group flex h-[56px] w-[80px] flex-col items-center justify-center gap-1 text-caption font-medium no-underline outline-none ${on ? 'text-ink' : 'text-ink-2'}`}>
      <RailPill icon={page.icon} on={on} />
      {page.title}
    </Link>
  );
}
