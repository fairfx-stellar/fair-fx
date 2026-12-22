import type { ReactNode } from 'react';
import { BackLink } from './back-link.tsx';

interface PageFrameProps {
  readonly title: string;
  /** Beside the title: how old the numbers are, or what the page is about. */
  readonly status: ReactNode;
  /** The choices of the whole page: on the right, or under each other on a phone. */
  readonly choices?: ReactNode;
  /** Whether a phone shows the page without the tabs: its title is then in a bar, after the way back. */
  readonly back?: boolean;
  readonly children: ReactNode;
}

/** A phone names the page in its tabs, so its title is only read aloud there, and a notice comes between the status and the choices. */
const ON_TAB = 'max-md:-order-2';
const IN_BAR = 'max-md:sticky max-md:top-0 max-md:z-10 max-md:-mx-4 max-md:-mt-4 max-md:h-[56px] max-md:bg-bg max-md:px-1';

/** The frame of every page: its title, its status and its choices on top, its cards under them. */
export function PageFrame({ title, status, choices, back = false, children }: PageFrameProps) {
  return (
    <div className="mx-auto box-border flex w-full max-w-[1640px] flex-1 flex-col gap-4 pr-6 pb-6 pl-2 max-lg:pr-5 max-md:gap-3 max-md:px-4 max-md:pt-4 max-md:pb-[max(16px,env(safe-area-inset-bottom))]">
      <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 gap-y-3 max-xl:py-4 max-md:contents">
        <div className={`flex flex-wrap items-center gap-x-[20px] gap-y-1 max-md:gap-x-1 ${back ? IN_BAR : ON_TAB}`}>
          {back ? <BackLink /> : null}
          <h1 className={`m-0 font-neon text-title font-normal ${back ? 'max-md:text-[22px]' : 'max-md:sr-only'}`}>{title}</h1>
          {back ? <div className="max-md:hidden">{status}</div> : status}
        </div>
        {choices === undefined ? null : <div className="flex flex-wrap items-center gap-3 max-md:flex-col max-md:items-stretch">{choices}</div>}
      </header>
      {children}
    </div>
  );
}
