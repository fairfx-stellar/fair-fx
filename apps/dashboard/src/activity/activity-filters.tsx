import { useId } from 'react';
import { Icon } from '../view/icon.tsx';
import { ActivityFilter, FILTER_WORDS } from './activity-filter.ts';

const CHIP =
  'relative box-border flex h-[32px] cursor-pointer items-center gap-2 rounded-chip border border-solid font-medium whitespace-nowrap transition-colors duration-(--anth-press) select-none before:absolute before:inset-x-0 before:-inset-y-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink';

/** Which part of the list is shown. A check marks it, so it does not rest on colour. */
export function ActivityFilters({ value, onChoose }: { value: ActivityFilter; onChoose: (filter: ActivityFilter) => void }) {
  const name = useId();

  return (
    <div role="radiogroup" aria-label="Show" className="flex flex-wrap gap-2">
      {Object.values(ActivityFilter).map((filter) => {
        const on = filter === value;

        return (
          <label key={filter} className={`${CHIP} ${on ? 'border-transparent bg-picked pr-4 pl-2 text-ink' : 'border-outline px-4 text-ink-2 hover:bg-layer-hover'}`}>
            <input type="radio" name={name} className="sr-only" checked={on} onChange={() => onChoose(filter)} />
            {on ? <Icon name="check" size={18} /> : null}
            {FILTER_WORDS[filter]}
          </label>
        );
      })}
    </div>
  );
}
