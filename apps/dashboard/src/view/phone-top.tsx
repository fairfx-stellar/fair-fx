import type { ReactNode } from 'react';
import { Icon } from './icon.tsx';
import type { PhoneTask } from './view.types.ts';

interface PhoneTopProps {
  readonly title: string;
  /** The step of a task, which has a way out in the place of the wallet and the menu. */
  readonly task?: PhoneTask | undefined;
  /** What stands on the right. */
  readonly children?: ReactNode;
}

/** The top of a phone on a page that is not a tab: its name, and what belongs to it on the right. It stays while the page scrolls. */
export function PhoneTop({ title, task, children }: PhoneTopProps) {
  return (
    <div className={`sticky top-0 z-10 -order-3 -mx-4 -mt-4 flex h-[56px] items-center gap-1 bg-bg pr-1 md:hidden ${task === undefined ? 'pl-4' : 'pl-1'}`}>
      {task === undefined ? null : (
        <button
          type="button"
          aria-label={task.leave === 'close' ? 'Close' : 'Back'}
          onClick={task.onLeave}
          className="flex size-[48px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink">
          <Icon name={task.leave === 'close' ? 'close' : 'arrow_back'} size={24} />
        </button>
      )}
      <p className="m-0 mr-auto font-neon text-[22px]">{task?.title ?? title}</p>
      {task === undefined ? children : <div className="pr-3">{task.aside}</div>}
    </div>
  );
}
