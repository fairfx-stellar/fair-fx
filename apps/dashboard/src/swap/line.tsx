import type { ReactNode } from 'react';

interface LineProps {
  /** An icon or a mark of 24 pixels. */
  readonly mark: ReactNode;
  readonly title: ReactNode;
  readonly text: ReactNode;
  /** What can be done about it, on the right. */
  readonly children?: ReactNode;
  readonly on?: boolean;
}

/** One line about the swap: what it is, a note under it, and its action. */
export function Line({ mark, title, text, children, on = false }: LineProps) {
  return (
    <div className={`flex min-h-[64px] items-center gap-4 rounded-box px-4 max-md:px-3 ${on ? 'bg-picked' : ''}`}>
      <span className="flex size-[24px] shrink-0 items-center justify-center">{mark}</span>
      <div className="grid min-w-0 flex-1">
        <span className="font-medium">{title}</span>
        <span className="text-pretty text-ink-2">{text}</span>
      </div>
      {children}
    </div>
  );
}
