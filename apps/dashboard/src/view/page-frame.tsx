import type { ReactNode } from 'react';

interface PageFrameProps {
  readonly title: string;
  /** Beside the title: how old the numbers are, or what the page is about. */
  readonly status: ReactNode;
  /** The choices of the whole page, on the right. */
  readonly choices?: ReactNode;
  readonly children: ReactNode;
}

/** The frame of every page: its title, its status and its choices on top, its cards under them. */
export function PageFrame({ title, status, choices, children }: PageFrameProps) {
  return (
    <div className="mx-auto box-border flex w-full max-w-[1640px] flex-1 flex-col gap-4 pr-6 pb-6 pl-2 max-lg:pr-5 max-md:px-4 max-md:pb-5">
      <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 gap-y-3 max-xl:py-4">
        <div className="flex flex-wrap items-center gap-x-[20px] gap-y-1">
          <h1 className="m-0 font-neon text-title font-normal">{title}</h1>
          {status}
        </div>
        {choices === undefined ? null : <div className="flex flex-wrap items-center gap-3">{choices}</div>}
      </header>
      {children}
    </div>
  );
}
