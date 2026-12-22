import type { SwapAssets } from '@fair-fx/core';
import { useState } from 'react';
import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { Card } from '../view/card.tsx';
import { Icon } from '../view/icon.tsx';
import { APPEAR } from '../view/motion.constants.ts';
import { amountOf, typedAmount } from './amount.ts';
import { exact, money } from './figures.ts';
import { SumBox } from './sum-box.tsx';
import { FITS } from './swap.classes.ts';

interface AmountsProps {
  readonly tokens: SwapAssets;
  readonly typed: string;
  readonly onType: (typed: string) => void;
  /** The whole balance as a plain decimal, `null` when there is none to use. */
  readonly all: string | null;
  readonly wrong: boolean;
  readonly balance: string;
  /** What the picked venue pays, `null` while it is asked. */
  readonly pays: string | null;
  readonly asking: boolean;
  readonly floor: string;
  readonly onTurn: () => void;
}

const FIGURE = `${FITS} leading-[1.21] tabular-nums`;
const ALL = 'relative cursor-pointer rounded-chip border-0 bg-transparent p-0 font-[inherit] text-body font-medium whitespace-nowrap text-accent before:absolute before:-inset-x-3 before:-inset-y-[14px] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink';
const TURN = 'absolute top-1/2 left-1/2 z-1 flex size-[40px] -translate-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-picked p-0 text-ink-2 outline-4 outline-solid outline-surface-1 transition-colors duration-(--anth-press) before:absolute before:-inset-1 hover:text-ink focus-visible:text-ink focus-visible:outline-2 focus-visible:outline-ink';

/** What the person pays and what they get for it. The amount is grouped once the typing is over. */
export function Amounts({ tokens: { input, output }, typed, onType, all, wrong, balance, pays, asking, floor, onTurn }: AmountsProps) {
  const [typing, setTyping] = useState(false);
  const amount = amountOf(typed);
  const shown = typing || amount === null ? typed : exact(amount);
  const got = pays === null ? (amount === null ? '0.00' : 'Not known') : money(pays);

  return (
    <Card label="Amounts" className="p-3 max-md:p-2">
      <div className="relative grid gap-2">
        <SumBox
          name={<label htmlFor="pay">You pay</label>}
          token={input}
          edge={wrong ? 'wrong' : 'typed'}
          chars={shown.length}
          help={
            <>
              <span id="pay-help" className={wrong ? 'text-danger' : ''}>{balance}</span>
              {all === null ? null : <button type="button" className={ALL} onClick={() => onType(all)}>Use all</button>}
            </>
          }>
          <input
            id="pay"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="0"
            aria-describedby="pay-help"
            aria-invalid={wrong}
            value={shown}
            onFocus={() => setTyping(true)}
            onBlur={() => setTyping(false)}
            onChange={({ target }) => onType(typedAmount(target.value, typed, input.decimals))}
            className={`box-border w-full border-0 bg-transparent p-0 font-[inherit] text-ink caret-accent outline-none placeholder:text-ink-2 ${FIGURE}`}
          />
        </SumBox>
        <SumBox name="You get about" token={output} edge="none" chars={got.length} help={<span>{floor}</span>}>
          {asking ? (
            <div className="animate-late overflow-hidden rounded-chip" aria-hidden="true"><Skeleton shape="title" width="min(200px, 100%)" height={36} /></div>
          ) : (
            <output htmlFor="pay" key={got} className={`block ${FIGURE} ${APPEAR} ${pays === null ? 'text-ink-2' : ''}`}>{got}</output>
          )}
        </SumBox>
        <button type="button" aria-label={`Swap ${output.code} to ${input.code} instead`} className={TURN} onClick={onTurn}><Icon name="swap_vert" /></button>
      </div>
    </Card>
  );
}
