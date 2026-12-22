import type { ReactNode } from 'react';

/** The top of the card on the right. A phone shows the picture without it. */
export function PanelHead({ title, note }: { title: string; note: ReactNode }) {
  return (
    <header className="max-md:hidden">
      <h2 className="m-0 text-heading font-medium">{title}</h2>
      <p className="mt-[2px] mb-0 text-pretty text-ink-2">{note}</p>
    </header>
  );
}
