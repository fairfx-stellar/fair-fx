import type { SwapAssets } from '@fair-fx/core';
import { Icon, type IconName } from '../view/icon.tsx';
import { Tube } from '../view/tube.tsx';
import { UNLIT_CLASS } from '../view/venue.constants.ts';

const ASKED: readonly { readonly icon: IconName; readonly title: string; readonly text: string }[] = [
  { icon: 'tune', title: 'How far below the FX rate', text: 'The least you accept, such as 1% less' },
  { icon: 'payments', title: 'The most you pay in one swap', text: 'So one wrong number cannot empty your wallet' },
  { icon: 'schedule', title: 'What happens over the weekend', text: 'The FX rate does not move from Friday to Sunday' },
];

/** In the place of the picture while there is no limit: why there is one, and what it asks. */
export function LimitFirst({ tokens: { input, output } }: { tokens: SwapAssets }) {
  return (
    <div className="flex flex-col gap-5 max-md:gap-3 max-md:rounded-card max-md:bg-surface-1 max-md:p-4">
      <div className="max-md:order-1">
        <h2 className="m-0 text-heading font-medium max-md:text-lead">Set your limit first</h2>
        <p className="mt-[2px] mb-0 text-ink-2 max-md:hidden">Only once for {input.code} to {output.code}. It then holds for every swap this way.</p>
      </div>
      <svg className="h-auto w-full max-md:max-w-[218px]" viewBox="0 0 536 154" aria-hidden="true">
        <Tube d="M4 14h528" look={UNLIT_CLASS} widths={[7, 2.4]} />
        <Tube d="M4 52c264 0 408 18 504 98" look={UNLIT_CLASS} widths={[7, 2.4]} />
      </svg>
      <p className="m-0 text-lead text-pretty text-ink-2 max-md:order-2 max-md:text-body">The guard needs to know how far below the FX rate you accept. Until you say so, it refuses every swap.</p>
      <ul className="m-0 grid list-none gap-4 p-0 max-md:hidden">
        {ASKED.map(({ icon, title, text }) => (
          <li key={title} className="flex items-center gap-4">
            <Icon name={icon} size={24} className="text-ink-2" />
            <div className="grid"><span className="font-medium">{title}</span><span className="text-ink-2">{text}</span></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
