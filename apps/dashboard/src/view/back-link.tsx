'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from './icon.tsx';

/** The way back from a page that is not a tab: to the page before it, with its choices, or to the overview when it was opened first. */
export function BackLink() {
  const router = useRouter();

  return (
    <Link
      href="/"
      aria-label="Back"
      className="flex size-[48px] items-center justify-center rounded-full text-ink hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink md:hidden"
      onNavigate={(event) => {
        if (window.navigation?.canGoBack) {
          event.preventDefault();
          router.back();
        }
      }}>
      <Icon name="arrow_back" size={24} />
    </Link>
  );
}
