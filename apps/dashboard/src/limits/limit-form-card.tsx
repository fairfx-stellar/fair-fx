import type { ReactNode } from 'react';
import type { SwapTokens } from '../display/index.ts';
import { ClosedChoice } from './closed-choice.tsx';
import { minutesWrong, mostWrong } from './form-checks.ts';
import { HowFar } from './how-far.tsx';
import { LimitField as Field } from './limit-field.tsx';
import { LimitField, type LimitForm } from './limits.types.ts';
import { groupedText, numberIn } from './numbers.ts';
import { VenueSwitch } from './venue-switch.tsx';

/** One part of the form: a part of the card, or a card of its own on a phone. */
const PART = 'border-0 border-solid border-outline-low pt-[20px] not-first:border-t max-md:rounded-card max-md:border-t-0! max-md:bg-surface-1 max-md:p-4';

export function FormPart({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`${PART} ${className}`}>{children}</div>;
}

interface LimitFormCardProps {
  readonly form: LimitForm;
  readonly wrongs: Partial<Record<LimitField, string>>;
  readonly tokens: SwapTokens;
  readonly decimals: number;
  readonly onChange: (change: Partial<LimitForm>) => void;
}

/** What a person chooses for a limit. On a phone its parts are cards, with what the limit does after the first. */
export function LimitFormCard({ form, wrongs, tokens, decimals, onChange }: LimitFormCardProps) {
  return (
    <section aria-label="Your limit" className="flex flex-col gap-[20px] rounded-card bg-surface-1 px-6 pt-1 pb-6 max-md:contents">
      <FormPart className="max-md:-order-5">
        <HowFar value={form.limit} wrong={wrongs[LimitField.Limit]} onChange={(limit) => onChange({ limit })} />
      </FormPart>
      <FormPart className="grid grid-cols-2 items-start gap-4 max-xl:grid-cols-1 max-md:-order-3">
        <Field
          label="Most in one swap"
          unit={tokens.input}
          help={Number(numberIn(form.most, decimals)) === 0 && form.most !== '' ? '0 pauses every swap this way' : 'One swap can never pay more'}
          value={form.most}
          check={(value) => mostWrong(value, decimals)}
          onChange={(most) => onChange({ most })}
          onLeave={(most) => onChange({ most: groupedOr(most, decimals) })}
        />
        <Field label="Oldest FX rate accepted" unit="minutes" help="An older rate stops the swap" value={form.minutes} check={minutesWrong} onChange={(minutes) => onChange({ minutes })} />
      </FormPart>
      <FormPart className="max-md:-order-2 max-md:px-2">
        <ClosedChoice value={form.closed} limit={form.closedLimit} window={form.window} onChoose={(closed) => onChange({ closed })} onLimit={(closedLimit) => onChange({ closedLimit })} />
      </FormPart>
      <FormPart className="max-md:-order-1">
        <VenueSwitch on={form.soroswap} others={form.otherVenues.length} wrong={wrongs[LimitField.Venues]} onChange={(soroswap) => onChange({ soroswap })} />
      </FormPart>
    </section>
  );
}

/** An amount with its commas, or as it was typed when it is not one. */
export function groupedOr(text: string, decimals: number): string {
  const amount = numberIn(text, decimals);

  return amount === null ? text : groupedText(amount);
}
