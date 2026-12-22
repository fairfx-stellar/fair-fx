'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { type ChangeChoice, ChoiceContext } from './busy.ts';

/**
 * The page that is open. While it waits for the numbers of a new choice, `data-busy` names the choices it
 * waits for, so that only what they change looks old.
 */
export function PageMain({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [busy, start] = useTransition();
  const [params, setParams] = useState('');
  // The address changes with the answer. A second choice made before that adds to the first.
  const asked = useRef<string | null>(null);
  useEffect(() => {
    if (!busy) {
      asked.current = null;
    }
  }, [busy, path]);

  const change = useCallback<ChangeChoice>((next, chosen, show) => {
    const query = new URLSearchParams(asked.current ?? window.location.search);
    query.set(next, chosen);
    const first = asked.current === null;
    asked.current = query.toString();
    setParams((waiting) => (first ? next : `${waiting} ${next}`));
    start(() => {
      show();
      router.replace(`${path}?${query}`, { scroll: false });
    });
  }, [path, router]);

  return (
    <main className="group/page flex min-w-0 flex-1 flex-col" data-busy={busy ? params : undefined} aria-busy={busy}>
      <ChoiceContext value={change}>{children}</ChoiceContext>
      <span className="sr-only" role="status">{busy ? 'Reading the numbers for your choice' : ''}</span>
    </main>
  );
}
