import { Field } from '../anthing/components/field/field';

interface LimitFieldProps {
  readonly label: string;
  readonly unit: string;
  readonly help: string;
  readonly value: string;
  /** What is wrong with a value, if anything: said once the field is left, and until it is right. */
  readonly check: (value: string) => string | undefined;
  readonly onChange: (value: string) => void;
  /** Writes the value as the page writes numbers, once the field is left. */
  readonly onLeave?: (value: string) => void;
}

/** The catalog's field as the drawing has it: 56 high, with its name inside, its unit at the end, and a border that says its state. */
const LOOK = [
  'relative [&_label]:pointer-events-none [&_label]:absolute [&_label]:top-2 [&_label]:left-4 [&_label]:z-1 [&_label]:text-caption [&_label]:font-normal! [&_label]:text-ink-2',
  '[&_.anth-field-box]:box-border! [&_.anth-field-box]:min-h-[56px]! [&_.anth-field-box]:rounded-box! [&_.anth-field-box]:border [&_.anth-field-box]:border-solid [&_.anth-field-box]:border-outline [&_.anth-field-box]:px-4!',
  '[&_.anth-field-box]:bg-surface-2! [&_.anth-field-box]:shadow-none! [&_.anth-field-box>span]:order-1 [&_.anth-field-box>span]:text-ink-2',
  'has-[input:focus]:[&_.anth-field-box]:border-accent has-[input:focus]:[&_.anth-field-box]:shadow-[inset_0_0_0_1px_var(--color-accent)]! has-[input:focus]:[&_label]:text-accent',
  'data-[wrong=true]:[&_.anth-field-box]:border-danger! data-[wrong=true]:[&_.anth-field-box]:shadow-[inset_0_0_0_1px_var(--color-danger)]! data-[wrong=true]:[&_label]:text-danger!',
  '[&_input]:pt-[20px]! [&_input]:text-lead! [&_input]:tabular-nums [&_.anth-field-note]:px-4',
].join(' ');

/** One number of the form. */
export function LimitField({ label, unit, help, value, check, onChange, onLeave }: LimitFieldProps) {
  return (
    <Field
      className={LOOK}
      label={label}
      help={help}
      icon={<span>{unit}</span>}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={value}
      check={check}
      onChange={(event) => onChange(event.currentTarget.value)}
      onBlur={(event) => onLeave?.(event.currentTarget.value)}
    />
  );
}
