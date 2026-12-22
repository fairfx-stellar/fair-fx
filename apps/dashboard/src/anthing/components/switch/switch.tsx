import { useEffect, useId, useRef, useState } from "react";
import "../theme/theme.css";
import "./switch.css";

export type SwitchProps = {
  label: string;
  help?: string;
  checked: boolean;
  /** Return a promise to save. The switch moves at once and goes back when the promise fails. */
  onChange: (on: boolean) => unknown;
  /** Said under the label when a change was not saved. */
  failed?: string;
  retryLabel?: string;
  disabled?: boolean;
};

export function Switch({
  label,
  help,
  checked,
  onChange,
  failed = "Not saved. Check the connection.",
  retryLabel = "Try again",
  disabled,
}: SwitchProps) {
  const id = useId();
  const [on, setOn] = useState(checked);
  const [wanted, setWanted] = useState<boolean>();
  const saved = useRef(checked);
  const last = useRef(0);

  useEffect(() => {
    saved.current = checked;
    setOn(checked);
  }, [checked]);

  async function change(next: boolean) {
    const turn = ++last.current;
    setOn(next);
    setWanted(undefined);
    try {
      await onChange(next);
      if (turn === last.current) saved.current = next;
    } catch {
      // A later tap has its own answer: only the last one may move the switch back.
      if (turn !== last.current) return;
      setOn(saved.current);
      setWanted(next);
    }
  }

  const lost = wanted !== undefined;
  return (
    <div className="anth-switch">
      <label>
        <span className="anth-switch-text">
          <span className="anth-switch-label">{label}</span>
          {help && (
            <span className="anth-switch-help" id={`${id}-help`}>
              {help}
            </span>
          )}
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={on}
          disabled={disabled}
          aria-label={label}
          aria-describedby={`${help ? `${id}-help ` : ""}${id}-lost`}
          onChange={(event) => change(event.currentTarget.checked)}
        />
      </label>
      <div className="anth-switch-lost" data-open={lost}>
        <div id={`${id}-lost`} role="status">
          {lost && (
            <>
              <span>{failed}</span>
              <button type="button" onClick={() => change(wanted)}>
                {retryLabel}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
