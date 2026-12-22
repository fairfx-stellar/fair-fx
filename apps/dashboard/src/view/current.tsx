import type { CSSProperties } from 'react';

interface CurrentProps {
  /** Runs only while the page waits for the numbers of a new choice. */
  readonly whenBusy?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** The current in a line that waits for its numbers. It is pale, not green: there is no FX rate to say yet. */
export function Current({ whenBusy = false, className = 'inset-0', style }: CurrentProps) {
  return (
    <span className={`pointer-events-none absolute animate-late overflow-hidden rounded-full motion-reduce:hidden ${whenBusy ? 'hidden group-data-busy/page:block' : ''} ${className}`} style={style} aria-hidden="true">
      <span className="absolute inset-y-0 left-0 w-1/4 animate-current bg-linear-to-r from-transparent via-ink to-transparent" />
    </span>
  );
}
