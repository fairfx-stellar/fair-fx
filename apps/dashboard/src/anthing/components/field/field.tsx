import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent, InputHTMLAttributes, ReactNode } from "react";
import "../theme/theme.css";
import "./field.css";

/** The count shows once this many characters or fewer are left. */
const COUNT_FROM = 20;

export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "maxLength"> & {
  label: string;
  /** Keeps the label for screen readers only, for a search with an icon. */
  hideLabel?: boolean;
  help?: string;
  icon?: ReactNode;
  /** Marks the field as one that may stay empty. Required fields have no mark. */
  optional?: boolean;
  /** The longest text. Typing past it is allowed, so a paste is never cut without a word. */
  limit?: number;
  /** Returns what to fix, or nothing. Runs on leaving the field, then on every key until it is right. */
  check?: (value: string) => string | undefined;
  /** A problem found elsewhere, such as by the server. */
  error?: string;
};

export function Field({
  label,
  hideLabel,
  help,
  icon,
  optional,
  limit,
  check,
  error,
  id,
  className = "",
  onChange,
  onBlur,
  ...rest
}: FieldProps) {
  const own = useId();
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string>();
  const [left, setLeft] = useState(Infinity);
  const shown = error ?? problem;
  const inputId = id ?? own;
  const noteId = `${inputId}-note`;

  const find = (value: string) =>
    limit !== undefined && value.length > limit ? `Use ${limit} characters or fewer` : check?.(value);

  // The browser then stops a form from being sent while the field is wrong.
  useEffect(() => input.current?.setCustomValidity(find(input.current.value) ?? ""));

  function change(event: ChangeEvent<HTMLInputElement>) {
    const { value } = event.currentTarget;
    const found = find(value);
    event.currentTarget.setCustomValidity(found ?? "");
    if (limit !== undefined) setLeft(limit - value.length);
    if (problem) setProblem(found);
    onChange?.(event);
  }

  function leave(event: FocusEvent<HTMLInputElement>) {
    // An empty field is not wrong yet: the person may only be passing through.
    if (event.currentTarget.value) setProblem(find(event.currentTarget.value));
    onBlur?.(event);
  }

  function refuse(event: FormEvent<HTMLInputElement>) {
    event.preventDefault();
    const field = event.currentTarget;
    setProblem(field.validationMessage);
    if (field.form?.querySelector("input:invalid") === field) field.focus();
  }

  return (
    <div className={`anth-field ${className}`} data-wrong={Boolean(shown)}>
      <label htmlFor={inputId} className={hideLabel ? "anth-hidden" : undefined}>
        {label}
        {optional && <span> (optional)</span>}
      </label>
      <div className="anth-field-box">
        {icon}
        <input
          {...rest}
          ref={input}
          id={inputId}
          aria-invalid={Boolean(shown)}
          aria-describedby={noteId}
          onChange={change}
          onBlur={leave}
          onInvalid={refuse}
        />
      </div>
      {/* Help and problem share one place, so the form below does not jump when one replaces the other. */}
      <div className="anth-field-note" data-open={Boolean(shown ?? help) || left <= COUNT_FROM}>
        <div id={noteId} aria-live="polite">
          <span key={shown ?? help}>{shown ?? help}</span>
          {left <= COUNT_FROM && <span className="anth-field-count">{left < 0 ? `${-left} over` : `${left} left`}</span>}
        </div>
      </div>
    </div>
  );
}
