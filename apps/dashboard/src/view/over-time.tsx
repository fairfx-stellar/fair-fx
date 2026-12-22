import type { ReactNode } from 'react';
import { LimitChoice } from './limit-choice.tsx';

/** The card of the history's chart, with its runs or without. */
export const OVER_TIME = 'flex flex-col gap-4 px-6 pt-[20px] pb-4 max-md:gap-3 max-md:p-4';

/** What the chart shows. A phone has its size in the menu beside it. */
export function OverTimeTitle({ amount }: { amount: string }) {
  return (
    <>
      <span className="max-md:hidden">Each venue against the FX rate, for {amount}</span>
      <span className="md:hidden">Against the FX rate</span>
    </>
  );
}

/** Under the chart of a phone: how to read it, and the limit, which stands over it where there is room. */
export function OverTimeFoot({ limitBps, children }: { limitBps: number; children: ReactNode }) {
  return (
    <div className="grid gap-3 md:hidden">
      <p className="m-0 text-pretty text-ink-2">{children}</p>
      <div className="border-0 border-t border-solid border-outline-low pt-3">
        <LimitChoice limitBps={limitBps} title="Your limit" />
      </div>
    </div>
  );
}
