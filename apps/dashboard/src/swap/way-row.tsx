import type { ReactNode } from 'react';
import { Icon } from '../view/icon.tsx';
import { Line } from './line.tsx';
import { WaitMark } from './wait-mark.tsx';

export type RowState = 'done' | 'now' | 'unknown';

/** One thing a swap goes through on its way: behind it, or being waited for. */
export function WayRow({ state, title, text }: { state: RowState; title: string; text: ReactNode }) {
  const mark = state === 'now' ? <WaitMark /> : <Icon name={state === 'done' ? 'check_circle' : 'help'} size={24} className={state === 'done' ? 'text-accent' : 'text-warning'} />;

  return <li><Line mark={mark} title={title} text={text} on={state !== 'done'} /></li>;
}
