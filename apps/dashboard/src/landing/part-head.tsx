import type { ReactNode } from 'react';

/** The heading of a part of the landing page, and what it means in a sentence or two. */
export function PartHead({ title, note, children }: { title: string; note: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
      <div>
        <h2 className="m-0 font-neon text-[48px] leading-[1.2] font-normal text-balance max-lg:text-[40px] max-md:text-[30px] max-md:leading-[1.28]">{title}</h2>
        <p className="mt-2 mb-0 max-w-[720px] text-[18px] leading-[27px] text-pretty text-ink-2 max-md:mt-1 max-md:text-lead">{note}</p>
      </div>
      {children}
    </header>
  );
}
