import { useEffect, useState } from "react";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import "../theme/theme.css";
import "./button.css";

/** How long the button says that the work is done, in milliseconds. */
const DONE_SHOWN = 2000;

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "onError"> & {
  /** `main` once per view, `quiet` for the rest, `danger` for what cannot be undone. */
  kind?: "main" | "quiet" | "danger";
  icon?: ReactNode;
  /** Fills the width of its box, as on a phone. */
  wide?: boolean;
  /** Return a promise and the button shows the work: busy, then done. Throw when it fails. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
  /** Told when the promise fails. Show the reason next to what failed, not in the button. */
  onError?: (error: unknown) => void;
  busyLabel?: string;
  doneLabel?: string;
};

type Phase = "idle" | "busy" | "done";

export function Button({
  kind = "main",
  icon,
  wide,
  onClick,
  onError,
  busyLabel = "Working",
  doneLabel,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (phase !== "done") return;
    const reset = setTimeout(() => setPhase("idle"), DONE_SHOWN);
    return () => clearTimeout(reset);
  }, [phase]);

  async function press(event: MouseEvent<HTMLButtonElement>) {
    if (phase === "busy") return event.preventDefault();
    const work = onClick?.(event);
    if (!(work instanceof Promise)) return;
    setPhase("busy");
    try {
      await work;
      setPhase(doneLabel ? "done" : "idle");
    } catch (error) {
      setPhase("idle");
      if (!onError) throw error;
      onError(error);
    }
  }

  return (
    <button
      {...rest}
      type={type}
      className={`anth-button ${className}`}
      data-kind={kind}
      data-phase={phase}
      data-wide={wide}
      aria-busy={phase === "busy"}
      onClick={press}
    >
      {/* The labels share one cell, so the button keeps its width while one turns into the next. */}
      <span className="anth-button-label" data-for="idle">
        {icon}
        {children}
      </span>
      <span className="anth-button-label" data-for="busy" aria-hidden="true">
        <span className="anth-button-spinner" />
        {busyLabel}
      </span>
      {doneLabel && (
        <span className="anth-button-label" data-for="done" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="16" height="16">
            <path d="m3 8.5 3.5 3.5L13 4.5" pathLength="1" />
          </svg>
          {doneLabel}
        </span>
      )}
      <span className="anth-hidden" role="status">
        {phase === "busy" ? busyLabel : phase === "done" ? doneLabel : ""}
      </span>
    </button>
  );
}
