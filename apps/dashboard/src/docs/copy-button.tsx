'use client';

import { useEffect, useState } from 'react';
import { Icon } from '../view/icon.tsx';

/** How long the button says what became of the copy, in milliseconds. */
const SAID_MS = 2000;

const WORDS = { copied: 'Copied', failed: 'Not copied' } as const;

/** Copies a sample, and says so where the finger or the pointer is. */
export function CopyButton({ text, what }: { text: string; what: string }) {
  const [said, setSaid] = useState<keyof typeof WORDS>();
  useEffect(() => {
    if (said === undefined) {
      return undefined;
    }

    const timer = setTimeout(() => setSaid(undefined), SAID_MS);

    return () => clearTimeout(timer);
  }, [said]);

  const copy = () => navigator.clipboard.writeText(text).then(() => setSaid('copied'), () => setSaid('failed'));

  return (
    <div className="flex shrink-0 items-center">
      <span role="status" className={`pr-1 text-caption font-medium ${said === 'failed' ? 'text-danger' : 'text-ink'}`}>{said === undefined ? '' : WORDS[said]}</span>
      <button
        type="button"
        aria-label={`Copy: ${what}`}
        onClick={copy}
        className="relative flex size-[40px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink-2 hover:bg-layer-hover hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink max-md:before:absolute max-md:before:-inset-1">
        <Icon name={said === 'copied' ? 'check' : 'content_copy'} />
      </button>
    </div>
  );
}
