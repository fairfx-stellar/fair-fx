import { useEffect, useRef } from "react";
import type { ChangeEvent } from "react";
import "../theme/theme.css";
import "./checkbox.css";

export type CheckboxProps = {
  label: string;
  help?: string;
  /** `mixed` when some of what it stands for is picked. */
  checked: boolean | "mixed";
  /** Mixed turns on first: one tap picks the rest, the next one clears all. */
  onChange: (on: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Keeps the label for screen readers only, as in a row that already shows the name. */
  hideLabel?: boolean;
  disabled?: boolean;
};

export function Checkbox({ label, help, checked, onChange, hideLabel, disabled }: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  const mixed = checked === "mixed";

  // The browser clears the mixed mark on every click, so it is set again after each render.
  useEffect(() => {
    input.current!.indeterminate = mixed;
  });

  return (
    <label className="anth-checkbox" data-bare={hideLabel}>
      <span className="anth-checkbox-box">
        <input
          ref={input}
          type="checkbox"
          checked={checked === true}
          disabled={disabled}
          onChange={(event) => onChange(mixed || event.currentTarget.checked, event)}
        />
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path className="anth-checkbox-check" d="m3.5 8.5 3 3 6-7" pathLength="1" />
          <path className="anth-checkbox-dash" d="M4 8h8" pathLength="1" />
        </svg>
      </span>
      <span className={hideLabel ? "anth-hidden" : "anth-checkbox-text"}>
        <span className="anth-checkbox-label">{label}</span>
        {help && <span className="anth-checkbox-help">{help}</span>}
      </span>
    </label>
  );
}

export type CheckboxesProps = {
  label: string;
  options: { id: string; label: string; help?: string; disabled?: boolean }[];
  value: string[];
  onChange: (value: string[]) => void;
  /** Adds a first box that picks or clears all, such as "All trips". Worth it from four options on. */
  all?: string;
};

/** Any number out of a short list, with one box for all of them. */
export function Checkboxes({ label, options, value, onChange, all }: CheckboxesProps) {
  const open = options.filter(({ disabled }) => !disabled).map(({ id }) => id);
  const picked = open.filter((id) => value.includes(id)).length;
  // What is picked and cannot be changed stays as it is. The order is always that of the options.
  const set = (next: (id: string) => boolean) =>
    onChange(options.filter(({ id, disabled }) => (disabled ? value.includes(id) : next(id))).map(({ id }) => id));

  return (
    <fieldset className="anth-checkboxes" data-all={Boolean(all)}>
      <legend>{label}</legend>
      {all && (
        <Checkbox
          label={all}
          checked={picked === 0 ? false : picked === open.length || "mixed"}
          onChange={(on) => set(() => on)}
        />
      )}
      {options.map((option) => (
        <Checkbox
          key={option.id}
          label={option.label}
          help={option.help}
          disabled={option.disabled}
          checked={value.includes(option.id)}
          onChange={(on) => set((id) => (id === option.id ? on : value.includes(id)))}
        />
      ))}
    </fieldset>
  );
}
