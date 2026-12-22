import Link from 'next/link';
import { PhoneTabLine } from './phone-tab-line.tsx';
import type { NavPage } from './view.types.ts';

/** One page on a phone, side by side with the others, with a line under the open one. */
export function PhoneTab({ page, on }: { page: NavPage; on: boolean }) {
  return (
    <Link
      href={page.href}
      aria-current={on ? 'page' : undefined}
      className={`relative flex h-[48px] flex-1 items-center justify-center rounded-chip font-medium no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink ${on ? 'text-ink' : 'text-ink-2'}`}>
      {page.title}
      <PhoneTabLine on={on} />
    </Link>
  );
}
