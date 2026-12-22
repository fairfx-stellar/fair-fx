import { type ReactNode, Suspense } from 'react';
import { Icon, type IconName } from '../view/icon.tsx';
import { PART, ROOM } from './landing.constants.ts';
import type { Landing } from './landing.types.ts';
import { LimitCard } from './limit-card.tsx';
import { limitExample } from './limit-example.ts';
import { PartHead } from './part-head.tsx';

/** What a person does, in the order it is done. */
const STEPS: readonly { readonly icon: IconName; readonly name: string; readonly text: string }[] = [
  { icon: 'tune', name: 'Pick your limit', text: 'Per direction, with the most you pay in one swap and what to do over the weekend.' },
  { icon: 'edit_square', name: 'Sign it once', text: 'From your own wallet. Nobody else can change it, and the contract has no admin.' },
  { icon: 'swap_horiz', name: 'Swap', text: 'The payout is checked against the latest FX rate, and refused when that rate is too old.' },
];

/** What a limit is, with a real quote held to one. */
export function LimitPart({ landing }: { landing: Landing }): ReactNode {
  return (
    <section className={`${ROOM} ${PART}`}>
      <PartHead title="Set a limit. A contract holds it." note="You say how far below the FX rate you accept. When a swap would pay less, it is undone and your money stays with you. Limits and swaps run on Testnet for now." />
      <div className="mt-[40px] grid grid-cols-[minmax(0,700fr)_minmax(0,564fr)] gap-4 max-lg:grid-cols-1 max-md:mt-5 max-md:gap-3">
        <Suspense fallback={<LimitCard example={undefined} state="loading" />}><MeasuredLimit landing={landing} /></Suspense>
        <ol className="m-0 grid list-none gap-4 p-0 max-md:gap-5 max-md:rounded-card max-md:bg-surface-1 max-md:p-4">
          {STEPS.map(({ icon, name, text }) => (
            <li key={name} className="flex items-center gap-5 rounded-card bg-surface-1 px-5 py-5 max-md:items-start max-md:gap-4 max-md:p-0">
              <span className="flex size-[56px] shrink-0 items-center justify-center rounded-full bg-picked text-accent max-md:size-[48px]"><Icon name={icon} size={24} /></span>
              <div>
                <h3 className="m-0 text-[19px] leading-[1.5] font-medium max-md:text-lead">{name}</h3>
                <p className="m-0 text-pretty text-ink-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export async function MeasuredLimit({ landing }: { landing: Landing }) {
  const numbers = await landing;

  return <LimitCard example={numbers === undefined ? undefined : limitExample(numbers)} state={numbers === undefined ? 'failed' : 'measured'} />;
}
