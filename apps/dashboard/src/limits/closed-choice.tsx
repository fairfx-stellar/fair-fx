import { useId } from 'react';
import { ClosedHoursKind, type WeeklyWindow } from '@fair-fx/core';
import { Icon } from '../view/icon.tsx';
import { percentWrong } from './form-checks.ts';
import { LimitField } from './limit-field.tsx';
import { windowWords } from './limit-words.ts';

const CHOICES = [
  { kind: ClosedHoursKind.Refuse, title: 'Refuse every swap', note: 'The safest choice' },
  { kind: ClosedHoursKind.Limit, title: 'Use a wider limit', note: 'A second limit for those hours, such as 3%' },
  { kind: ClosedHoursKind.None, title: 'Keep the same limit', note: 'Compared with Friday\'s last rate' },
] as const;

interface ClosedChoiceProps {
  readonly value: ClosedHoursKind;
  readonly limit: string;
  readonly window: WeeklyWindow;
  readonly onChoose: (kind: ClosedHoursKind) => void;
  readonly onLimit: (limit: string) => void;
}

/** What happens to a swap in the hours the FX rate does not move. */
export function ClosedChoice({ value, limit, window, onChoose, onLimit }: ClosedChoiceProps) {
  const id = useId();

  return (
    <div className="grid">
      <h2 id={id} className="m-0 text-heading font-medium max-md:px-2 max-md:text-lead">While the FX market is closed</h2>
      <p className="mt-1 mb-2 text-pretty text-ink-2 max-md:px-2">From {windowWords(window)} the FX rate does not move</p>
      <div role="radiogroup" aria-labelledby={id} className="grid gap-1 max-md:gap-0">
        {CHOICES.map(({ kind, title, note }) => {
          const on = kind === value;

          return (
            <div key={kind}>
              <label className={`flex min-h-[56px] cursor-pointer items-center gap-4 rounded-box px-4 transition-colors duration-(--anth-press) select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink max-md:min-h-[64px] ${on ? 'bg-picked' : 'hover:bg-layer-hover'}`}>
                <input type="radio" name={id} className="sr-only" checked={on} onChange={() => onChoose(kind)} />
                <Icon name={on ? 'radio_button_checked' : 'radio_button_unchecked'} size={24} className={on ? 'text-accent' : 'text-ink-2'} />
                <span className="grid">
                  <span className="font-medium">{title}</span>
                  <span className="text-ink-2">{note}</span>
                </span>
              </label>
              {on && kind === ClosedHoursKind.Limit ? (
                <div className="py-3 pl-[56px] transition-opacity duration-(--anth-change) starting:opacity-0 max-md:pl-0">
                  <LimitField label="Below the FX rate in those hours" unit="%" help="Under this, the swap is undone" value={limit} check={percentWrong} onChange={onLimit} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
