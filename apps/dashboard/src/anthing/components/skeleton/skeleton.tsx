import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "../theme/theme.css";
import "./skeleton.css";

/** Content that comes sooner than this shows no grey shapes, in milliseconds. */
const WAIT = 300;
/** Grey shapes that did show stay at least this long, so they do not blink. */
const LEAST = 500;

export type SkeletonProps = {
  shape?: "text" | "title" | "picture" | "control";
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
};

/** A grey shape with the size of what it stands for. */
export function Skeleton({ shape = "text", width, height }: SkeletonProps) {
  return <span className="anth-skeleton" data-shape={shape} style={{ width, height }} />;
}

/** Shows `shapes` while `when` is true, without a flash when the content is quick. */
export function Loading({ when, shapes, children, label = "Loading" }: { when: boolean; shapes: ReactNode; children: ReactNode; label?: string }) {
  const [grey, setGrey] = useState(false);
  const since = useRef(0);

  useEffect(() => {
    const wait = when ? WAIT : Math.max(0, since.current + LEAST - performance.now());
    if (when === grey) return;
    const timer = setTimeout(() => {
      if (when) since.current = performance.now();
      setGrey(when);
    }, wait);
    return () => clearTimeout(timer);
  }, [when, grey]);

  return (
    <div className="anth-loading" aria-busy={when}>
      <span className="anth-hidden" role="status">
        {grey ? label : ""}
      </span>
      {grey ? (
        <div className="anth-loading-shapes" aria-hidden="true">
          {shapes}
        </div>
      ) : (
        !when && <div className="anth-loading-content">{children}</div>
      )}
    </div>
  );
}
