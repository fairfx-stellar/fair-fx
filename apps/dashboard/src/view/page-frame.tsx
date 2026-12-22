import type { ReactNode } from 'react';
import { WalletButton } from '../wallet/wallet-button.tsx';
import { BackLink } from './back-link.tsx';
import { PhoneMenu } from './phone-menu.tsx';
import { PhoneTop } from './phone-top.tsx';
import type { PhoneTask } from './view.types.ts';

interface PageFrameProps {
  readonly title: string;
  /** Beside the title: how old the numbers are, or what the page is about. */
  readonly status: ReactNode;
  /** The choices of the whole page: on the right, or under each other on a phone. */
  readonly choices?: ReactNode;
  /**
   * What a phone has on top: nothing for a `tab`, since the tabs name it, the name, the wallet and the menu
   * for a `place` of the bar at the bottom, and the way back for a page that is `alone`, without that bar.
   */
  readonly phone?: 'tab' | 'place' | 'alone';
  /** The step of a task that is open. A phone shows it alone, with a way out. */
  readonly task?: PhoneTask | undefined;
  /** Whether a phone leaves out the status and the choices, and the room they would take. */
  readonly wide?: boolean;
  readonly children: ReactNode;
}

/** The title of a tab or a place is shown elsewhere on a phone, so here it is only read aloud, and a notice comes between the status and the choices. */
const NAMED = 'max-md:-order-2';
const IN_BAR = 'max-md:sticky max-md:top-0 max-md:z-10 max-md:-mx-4 max-md:-mt-4 max-md:h-[56px] max-md:bg-bg max-md:px-1';

/** The frame of every page: its title, its status, its choices and the wallet on top, its cards under them. */
export function PageFrame({ title, status, choices, phone = 'tab', task, wide = false, children }: PageFrameProps) {
  const alone = phone === 'alone';

  return (
    <div
      data-alone={alone || task !== undefined ? '' : undefined}
      className="mx-auto box-border flex w-full max-w-[1640px] flex-1 flex-col gap-4 pr-6 pb-6 pl-2 max-lg:pr-5 max-md:gap-3 max-md:px-4 max-md:pt-4 max-md:pb-4">
      {phone === 'place' || task !== undefined ? <PhoneTop title={title} task={task}><WalletButton /><PhoneMenu /></PhoneTop> : null}
      <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 gap-y-3 max-xl:py-4 max-md:contents">
        <div className={`flex flex-wrap items-center gap-x-[20px] gap-y-1 max-md:gap-x-1 ${alone ? IN_BAR : NAMED} ${task === undefined && !wide ? '' : 'max-md:sr-only'}`}>
          {alone ? <BackLink /> : null}
          <h1 className={`m-0 font-neon text-title font-normal ${alone ? 'max-md:text-[22px]' : 'max-md:sr-only'}`}>{title}</h1>
          {alone ? <div className="max-md:hidden">{status}</div> : status}
        </div>
        <div className={`flex flex-wrap items-center gap-3 max-md:flex-col max-md:items-stretch ${choices === undefined || wide ? 'max-md:hidden' : ''}`}>
          {choices}
          <div className="max-md:hidden"><WalletButton /></div>
        </div>
      </header>
      {children}
    </div>
  );
}
