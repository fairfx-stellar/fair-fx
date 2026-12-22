import { useId } from 'react';
import { Icon } from './icon.tsx';
import type { ChoiceOption } from './view.types.ts';

interface SegmentsProps {
  /** What the choice is about. Read aloud, not shown. */
  readonly label: string;
  readonly options: readonly ChoiceOption[];
  readonly value: string;
  readonly onChoose: (value: string) => void;
}

const SEGMENT =
  'box-border flex h-[40px] cursor-pointer items-center gap-1.5 border border-outline font-medium whitespace-nowrap transition-colors duration-(--anth-press) select-none not-first:border-l-0 first:rounded-l-full last:rounded-r-full has-[:focus-visible]:z-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink';

/** Two or three choices side by side. A check marks the chosen one, so it does not rest on colour. Arrow keys move it. */
export function Segments({ label, options, value, onChoose }: SegmentsProps) {
  const name = useId();

  return (
    <div role="radiogroup" aria-label={label} className="flex">
      {options.map((option) => {
        const on = option.id === value;

        return (
          <label key={option.id} className={`${SEGMENT} ${on ? 'bg-picked pr-4 pl-3 text-ink' : 'px-4 text-ink-2 hover:bg-layer-hover'}`}>
            <input type="radio" className="sr-only" name={name} checked={on} onChange={() => onChoose(option.id)} />
            {on ? <Icon name="check" size={18} /> : null}
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
