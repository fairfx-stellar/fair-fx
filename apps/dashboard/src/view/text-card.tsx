import type { ReactNode } from 'react';

/** A card to read: a heading, and paragraphs or a list under it. `grow` fills the column to its end, `last` puts it after every other card where there is one column. */
export function TextCard({ title, grow = false, last = false, children }: { title: string; grow?: boolean; last?: boolean; children: ReactNode }) {
  return (
    <section className={`box-border grid content-start gap-[14px] rounded-card bg-surface-1 px-6 py-5 text-[15px] leading-normal text-pretty text-ink-2 max-md:p-4 *:m-0 ${grow ? 'flex-1' : ''} ${last ? 'max-lg:order-1' : ''}`}>
      <h2 className="text-heading leading-normal font-medium text-ink">{title}</h2>
      {children}
    </section>
  );
}
