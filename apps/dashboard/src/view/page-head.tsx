import type { ReactNode } from 'react';
import { RunLine } from './run-line.tsx';

/** A page's title, when its numbers were measured, and the choices that change them. */
export function PageHead({ title, runTime, children }: { title: string; runTime?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="m-0 text-title leading-snug font-title">{title}</h1>
        {runTime === undefined ? null : <RunLine runTime={runTime} />}
      </div>
      {children === undefined ? null : <div className="flex flex-wrap items-end gap-3">{children}</div>}
    </header>
  );
}
