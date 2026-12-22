import Link from 'next/link';
import { Suspense } from 'react';
import { CodeCard } from '../docs/code-card.tsx';
import { PairState } from '../display/index.ts';
import { Icon, type IconName } from '../view/icon.tsx';
import { PART, ROOM } from './landing.constants.ts';
import type { Landing } from './landing.types.ts';
import { PartHead } from './part-head.tsx';
import { safeSizeSample } from './safe-size-sample.ts';

const WAYS: readonly { readonly icon: IconName; readonly text: string }[] = [
  { icon: 'api', text: 'Rates, safe size and history over HTTP' },
  { icon: 'terminal', text: 'fairfx quote, policy, check and swap' },
  { icon: 'download', text: 'Every stored quote as CSV' },
];
const LINK = 'flex h-[40px] items-center justify-center rounded-full px-5 font-medium no-underline focus-visible:outline-2 focus-visible:outline-ink max-md:h-[48px]';

/** For who builds a wallet or a payment app: what there is, and one call with its answer of now. */
export function BuildPart({ landing }: { landing: Landing }) {
  return (
    <section className={`${ROOM} ${PART} grid grid-cols-[minmax(0,1fr)_minmax(0,608px)] gap-x-6 gap-y-5 max-lg:grid-cols-1`}>
      <div>
        <PartHead title="Put it in your wallet app" note="A public API with no key, a TypeScript SDK and a command line. All open source." />
        <ul className="m-0 mt-6 grid list-none gap-[14px] p-0 text-lead">
          {WAYS.map(({ icon, text }) => <li key={text} className="flex items-center gap-4"><Icon name={icon} size={24} className="text-accent" />{text}</li>)}
        </ul>
        <div className="mt-[28px] flex gap-1 max-md:hidden"><Links /></div>
      </div>
      <Suspense fallback={<CodeCard sample={safeSizeSample(undefined)} className="self-start" />}><MeasuredSample landing={landing} /></Suspense>
      <div className="grid grid-cols-2 gap-2 md:hidden"><Links /></div>
    </section>
  );
}

export function Links() {
  return (
    <>
      <Link href="/docs" className={`${LINK} bg-surface-3 text-ink hover:bg-picked`}>Read the docs</Link>
      <Link href="/docs/rates" className={`${LINK} text-accent hover:bg-layer-hover`}>API reference</Link>
    </>
  );
}

export async function MeasuredSample({ landing }: { landing: Landing }) {
  const numbers = await landing;

  return <CodeCard sample={safeSizeSample(numbers?.state === PairState.Unknown ? undefined : numbers)} className="self-start" />;
}
