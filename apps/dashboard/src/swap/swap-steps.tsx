import { Icon } from '../view/icon.tsx';

/** The steps of a swap, in order. */
export enum SwapStep {
  Amount,
  Review,
  Sign,
  Result,
}

const NAMES = ['Amount', 'Review', 'Sign', 'Result'] as const;
const DOT = 'box-border flex size-[28px] shrink-0 items-center justify-center rounded-full text-[13px] font-medium';

interface SwapStepsProps {
  readonly at: SwapStep;
  /** Whether the last step is behind the person too: the swap went through. */
  readonly over?: boolean;
  /** Numbers only, for the top of a phone. */
  readonly small?: boolean;
}

/** Where the person is between the amount and the result. A check marks what is behind them. */
export function SwapSteps({ at, over = false, small = false }: SwapStepsProps) {
  return (
    <ol aria-label="Steps of the swap" className={`m-0 flex list-none items-center p-0 ${small ? 'gap-2' : 'gap-3 px-2'}`}>
      {NAMES.map((name, step) => {
        const done = step < at || over;
        const here = step === at && !over;

        return (
          <li key={name} aria-current={here ? 'step' : undefined} className={`flex items-center ${small ? 'gap-2' : 'gap-3'}`}>
            {step === 0 ? null : <span className={`h-px ${small ? 'w-[8px]' : 'w-[20px] max-lg:w-[12px]'} ${done || here ? 'bg-outline' : 'bg-outline-low'}`} />}
            <span className="flex items-center gap-2">
              <span className={`${DOT} ${here ? 'bg-inverse text-on-inverse' : done ? 'bg-picked text-ink' : 'border border-solid border-outline text-ink-2'}`}>
                {done ? <Icon name="check" size={18} /> : step + 1}
              </span>
              <span className={small ? 'sr-only' : here ? 'font-medium' : 'text-ink-2 max-xl:sr-only'}>{name}</span>
              {done ? <span className="sr-only">done</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
