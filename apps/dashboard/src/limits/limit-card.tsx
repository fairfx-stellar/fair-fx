import type { ReactNode } from 'react';
import type { Direction } from '@fair-fx/core';
import { useActivity } from '../activity/index.ts';
import { dayOf, directionWords, hourOf, percentOf, swapTokens } from '../display/index.ts';
import { Card } from '../view/card.tsx';
import { Chip } from '../view/chip.tsx';
import { Facts } from '../view/facts.tsx';
import { MainLink } from '../view/main-link.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { PAIR_CODES } from './guard.ts';
import { limitFacts } from './limit-facts.tsx';
import { LimitPicture } from './limit-picture.tsx';
import { isPaused } from './limit-terms.ts';
import type { LimitTerms } from './limits.types.ts';
import { setHref } from './set-address.ts';
import { setOn } from './set-on.ts';

/** The card of one direction, with a limit, without one, or while it is read. */
export const LIMIT_CARD = 'flex flex-1 flex-col gap-[20px] px-6 pt-5 pb-[28px] max-md:gap-4 max-md:p-4';

export function LimitHead({ direction, children }: { direction: Direction; children?: ReactNode }) {
  return (
    <header className="flex min-h-[28px] items-center justify-between gap-3">
      <h2 className="m-0 text-heading font-medium">{directionWords(PAIR_CODES, direction)}</h2>
      {children}
    </header>
  );
}

interface LimitCardProps {
  readonly account: string;
  readonly direction: Direction;
  readonly terms: LimitTerms;
  readonly onRemove: () => void;
}

/** A limit that is set: how far below the FX rate a swap may go, what else it asks, and how to change it. */
export function LimitCard({ account, direction, terms, onRemove }: LimitCardProps) {
  const tokens = swapTokens(PAIR_CODES, direction);
  const at = setOn(useActivity(account), tokens, terms.limitBps);
  const paused = isPaused(terms);
  const when = at === null ? [] : [{ name: 'Set on', value: `${dayOf(Date.parse(at))}, ${hourOf(Date.parse(at))} UTC` }];

  return (
    <Card className={LIMIT_CARD}>
      <LimitHead direction={direction}>{paused ? <Chip tone="quiet" icon="block">Paused</Chip> : <Chip tone="good" icon="check_circle">On</Chip>}</LimitHead>
      <p className="m-0 flex flex-wrap items-baseline gap-x-4">
        <span className="font-neon text-display max-md:text-display-phone max-md:leading-[1.1]">{percentOf(terms.limitBps)}</span>
        <span className="text-lead text-ink-2">below the FX rate, at most</span>
      </p>
      <LimitPicture limitBps={terms.limitBps} />
      {paused ? <p className="m-0 text-ink-2">Every swap this way is refused, since 0 {tokens.input} is the most in one swap.</p> : null}
      <Facts facts={[...limitFacts(terms, tokens.input), ...when]} className="gap-[14px] max-md:gap-3" />
      <div className="mt-auto flex items-center gap-2 pt-2 max-md:grid max-md:grid-cols-2 max-md:[&_button]:min-h-[48px]">
        <MainLink kind="tonal" icon="edit" href={setHref(direction)}>Change</MainLink>
        <PlainButton onClick={onRemove}>Remove</PlainButton>
      </div>
    </Card>
  );
}
