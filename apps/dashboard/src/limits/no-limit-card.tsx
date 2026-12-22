import type { Direction } from '@fair-fx/core';
import { directionWords } from '../display/index.ts';
import { Card } from '../view/card.tsx';
import { Chip } from '../view/chip.tsx';
import { MainLink } from '../view/main-link.tsx';
import { UnlitSign } from '../view/unlit-sign.tsx';
import { PAIR_CODES } from './guard.ts';
import { LIMIT_CARD, LimitHead } from './limit-card.tsx';
import { setHref } from './set-address.ts';

/** A direction without a limit: the contract refuses every swap that way. `lit` for the one main action of the page. */
export function NoLimitCard({ direction, lit }: { direction: Direction; lit: boolean }) {
  return (
    <Card className={LIMIT_CARD}>
      <LimitHead direction={direction}><Chip tone="quiet" icon="remove_moderator">No limit</Chip></LimitHead>
      <div className="flex flex-1 flex-col items-center justify-center gap-[20px] text-center max-md:items-stretch max-md:gap-4 max-md:text-left">
        <UnlitSign className="max-w-[300px] max-md:max-w-none" />
        <div className="grid justify-items-center gap-1 max-md:justify-items-start">
          <h3 className="m-0 font-neon text-[24px] font-normal max-md:font-sans max-md:text-lead max-md:font-medium">Swaps this way are refused</h3>
          <p className="m-0 max-w-[340px] text-pretty text-ink-2">The guard has no limit for {directionWords(PAIR_CODES, direction)}, so it lets nothing through.</p>
        </div>
        <MainLink kind={lit ? 'main' : 'tonal'} icon="add" href={setHref(direction)}>Set a limit</MainLink>
      </div>
    </Card>
  );
}
