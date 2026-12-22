import type { ReactNode } from 'react';
import { PageFrame } from '../view/page-frame.tsx';
import type { PhoneTask } from '../view/view.types.ts';
import { SwapStep, SwapSteps } from './swap-steps.tsx';

interface SwapFrameProps {
  readonly step: SwapStep;
  readonly over?: boolean;
  /** The way out of a step on a phone. The amount has none: it is a place of the bar at the bottom. */
  readonly task?: Omit<PhoneTask, 'aside'>;
  readonly children: ReactNode;
}

/** The frame of every step: the network where the money moves, and where the person is. */
export function SwapFrame({ step, over = false, task, children }: SwapFrameProps) {
  return (
    <PageFrame
      title="Swap"
      phone="place"
      wide
      status={<p className="m-0 text-ink-2">Testnet</p>}
      choices={<SwapSteps at={step} over={over} />}
      task={task === undefined ? undefined : { ...task, aside: <SwapSteps at={step} over={over} small /> }}>
      {children}
    </PageFrame>
  );
}
