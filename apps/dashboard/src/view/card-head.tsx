import type { ReactNode } from 'react';

/** The top of a card: what it shows, one line on how to read it, and the choice that changes only this card. */
export function CardHead({ title, note, children }: { title: ReactNode; note?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 max-md:gap-x-2 @min-[760px]/card:flex-nowrap">
      <div className="min-w-0">
        <h2 className="m-0 text-heading font-medium text-pretty max-md:text-lead">{title}</h2>
        {note === undefined ? null : <p className="mt-[2px] mb-0 text-pretty text-ink-2">{note}</p>}
      </div>
      {children}
    </header>
  );
}
