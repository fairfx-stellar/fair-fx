import type { ReactNode } from 'react';
import { Tube } from './tube.tsx';
import { UNLIT_CLASS } from './venue.constants.ts';

/** In the place of a page with nothing to show: the picture with its light off, what happened, and what to do. */
export function UnlitMessage({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="box-border flex flex-1 flex-col items-center justify-center gap-[28px] rounded-card bg-surface-1 px-5 py-7 text-center max-md:rounded-none max-md:bg-transparent max-md:px-0 max-md:pt-4 max-md:pb-0">
      <div className="contents max-md:flex max-md:flex-1 max-md:flex-col max-md:items-center max-md:justify-center max-md:gap-[28px]">
        <svg className="h-auto w-full max-w-[420px] max-md:max-w-[280px]" viewBox="0 0 420 134" aria-hidden="true">
          <Tube d="M4 18.8h412" look={UNLIT_CLASS} widths={[6, 2.2]} />
          <Tube d="M4 48c206 0 320 14 394 78" look={UNLIT_CLASS} widths={[6, 2.2]} />
        </svg>
        <div className="grid max-w-[460px] gap-2" role="status">
          <h2 className="m-0 font-neon text-title font-normal text-balance max-md:text-[24px]">{title}</h2>
          <p className="m-0 text-lead text-pretty text-ink-2">{text}</p>
        </div>
      </div>
      <div className="contents max-md:grid max-md:w-full">{children}</div>
    </div>
  );
}
