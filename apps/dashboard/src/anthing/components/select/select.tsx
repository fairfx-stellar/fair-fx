import { useId } from "react";
import "../theme/theme.css";
import "./select.css";

export type SelectProps<T extends string> = {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

/** One choice from a list, in the picker of the system: a wheel or menu on a phone, a menu elsewhere. */
export function Select<T extends string>({ label, options, value, onChange, disabled }: SelectProps<T>) {
  const id = useId();
  return (
    <div className="anth-select">
      <label htmlFor={id}>{label}</label>
      <span className="anth-select-box">
        <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.currentTarget.value as T)}>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="m3 4.5 3-3 3 3M3 7.5l3 3 3-3" />
        </svg>
      </span>
    </div>
  );
}
