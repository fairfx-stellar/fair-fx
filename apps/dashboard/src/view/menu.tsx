import { Icon } from './icon.tsx';
import type { ChoiceOption } from './view.types.ts';

interface MenuProps {
  /** What the choice is about. Read aloud, not shown. */
  readonly label: string;
  readonly options: readonly ChoiceOption[];
  readonly value: string;
  readonly onChoose: (value: string) => void;
}

/** One of many, in the picker of the system: a menu, or a wheel on a phone, where text under 16 pixels would make Safari zoom in. */
export function Menu({ label, options, value, onChoose }: MenuProps) {
  return (
    <span className="relative box-border inline-flex h-[40px] shrink-0 items-center rounded-full border border-solid border-outline hover:bg-layer-hover has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChoose(event.currentTarget.value)}
        className="field-sizing-content h-[48px] cursor-pointer appearance-none rounded-full border-0 bg-transparent py-0 pr-[34px] pl-4 font-[inherit] text-body font-medium text-ink outline-none max-md:text-lead max-md:font-medium">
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
