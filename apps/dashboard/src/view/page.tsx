import type { ReactNode } from 'react';

/** The frame of a page inside the shell: as wide as the window allows, and tighter where the split is narrow. */
export function Page({ narrow = false, children }: { narrow?: boolean; children: ReactNode }) {
  const width = narrow ? 'max-w-[820px]' : 'max-w-[1240px]';

  return (
    <div
      className={`@container/page mx-auto box-border grid w-full grid-cols-1 gap-5 px-6 py-5 ${width} @max-[960px]/split:px-5 @max-[640px]/split:px-4 @max-[640px]/split:pt-2`}
    >
      {children}
    </div>
  );
}

/** Cards side by side where the page is wide, one over the other where it is not. */
export function Cards({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 items-start gap-5 @max-[800px]/page:grid-cols-1">{children}</div>;
}

/** A card that takes the whole width among the others. */
export function Wide({ children }: { children: ReactNode }) {
  return <div className="col-span-full">{children}</div>;
}

/** Text to read: paragraphs and lists, at a line length that reads, with the links underlined. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="grid max-w-[68ch] gap-3 leading-relaxed text-pretty *:m-0 [&_a]:text-ink [&_a]:underline-offset-3 [&_ul]:grid [&_ul]:gap-2 [&_ul]:ps-5">
      {children}
    </div>
  );
}
