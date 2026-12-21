import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

export type Sort = { by: string; down?: boolean };

/** Names as a person would order them: "Trip 2" before "Trip 10", and no difference between a and A. */
const names = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function compare(a: string | number, b: string | number, down = false) {
  const order = typeof a === "number" && typeof b === "number" ? a - b : names.compare(String(a), String(b));
  return down ? -order : order;
}

/** Every key from one to the other, whichever comes first. */
export function span(keys: string[], from: string, to: string) {
  const [start, end] = [keys.indexOf(from), keys.indexOf(to)].sort((a, b) => a - b);
  return start < 0 ? [to] : keys.slice(start, end + 1);
}

/** Moves the rows from where they were to where they are now, when they are sorted or some leave. */
export function useTravel(body: RefObject<HTMLElement | null>, order: string[]) {
  const places = useRef(new Map<string, number>());
  const key = order.join("\n");

  useLayoutEffect(() => {
    const rows = [...(body.current?.querySelectorAll<HTMLElement>("[data-key]") ?? [])];
    const before = places.current;
    places.current = new Map(rows.map((row) => [row.dataset.key!, row.offsetTop]));
    if (before.size === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const style = getComputedStyle(body.current!);
    const duration = parseFloat(style.getPropertyValue("--anth-screen"));
    const easing = style.getPropertyValue("--anth-ease");
    for (const row of rows) {
      const was = before.get(row.dataset.key!);
      const moved = was === undefined ? 0 : was - row.offsetTop;
      if (moved) row.animate([{ transform: `translateY(${moved}px)` }, { transform: "none" }], { duration, easing });
    }
  }, [key]);
}
