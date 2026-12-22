'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Button } from '../anthing/components/button/button';
import { Icon } from './icon.tsx';

/** The one main button of a page that could not be read: it asks the server for the page again. */
export function TryAgain() {
  const router = useRouter();
  const [busy, start] = useTransition();

  // The catalog's button draws the check of its own done state as an outline: the icon here is a filled shape.
  return (
    <Button
      className="[&_path]:fill-current! [&_path]:stroke-none! min-h-[56px]! px-[20px]! font-medium! shadow-main"
      icon={<Icon name="refresh" className={busy ? 'animate-spin' : ''} />}
      onClick={() => start(() => router.refresh())}>
      {busy ? 'Reading again' : 'Try again'}
    </Button>
  );
}
