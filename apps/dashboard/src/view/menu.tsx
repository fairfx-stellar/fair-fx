import { Icon } from './icon.tsx';
import type { ChoiceOption } from './view.types.ts';

interface MenuProps {
  /** What the choice is about. Read aloud, not shown. */
  readonly label: string;
  readonly options: readonly ChoiceOption[];
  readonly value: string;
  readonly onChoose: (value: string) => void;
}

/** One of many, in the picker of the system: a menu, or a wheel on a phone. */
export function Menu({ label, options, value, onChoose }: MenuProps) {
  return (
    <span className="relative inline-flex items-center">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChoose(event.currentTarget.value)}
        className="box-border field-sizing-content h-[40px] cursor-pointer appearance-none rounded-full border border-outline bg-transparent pr-[34px] pl-4 font-[inherit] text-body font-medium text-ink hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink">
        {options.map((option) => (
          <option key={option.id} value={option.id} className="bg-surface-2 text-ink">
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="arrow_drop_down" className="pointer-events-none absolute right-[10px] text-ink-2" />
    </span>
  );
}
