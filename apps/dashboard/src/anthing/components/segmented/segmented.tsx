import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "../theme/theme.css";
import "./segmented.css";

export type SegmentedProps<T extends string> = {
  /** What the choice is about. Read aloud, not shown. */
  label: string;
  options: { id: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  /** Gives every option the same width and fills the box, as on a phone. */
  wide?: boolean;
};

/** Two to five choices side by side, with one mark that slides to the chosen one. Arrow keys move it. */
export function Segmented<T extends string>({ label, options, value, onChange, wide }: SegmentedProps<T>) {
  const name = useId();
  const box = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<CSSProperties>();
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const element = box.current!;
    const measure = () => {
      const on = element.querySelector<HTMLElement>("label:has(:checked)");
      setMark(on ? { width: on.offsetWidth, translate: `${on.offsetLeft}px` } : undefined);
    };
    measure();
    // Only a later change slides: the mark does not fly in when the screen opens.
    const frame = requestAnimationFrame(() => setReady(true));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [value, options.length]);

  return (
    <div ref={box} role="radiogroup" aria-label={label} className="anth-segmented" data-wide={wide} data-ready={ready}>
      {mark && <span className="anth-segmented-mark" style={mark} aria-hidden="true" />}
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="radio"
            className="anth-hidden"
            name={name}
            checked={option.id === value}
            onChange={() => onChange(option.id)}
          />
          <span className="anth-segmented-label">{option.label}</span>
        </label>
      ))}
    </div>
  );
}
