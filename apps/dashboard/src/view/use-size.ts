import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** The size of a box in pixels. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/** How long after its last change a box counts as settled, in milliseconds. */
const SETTLED_MS = 120;

/**
 * The size of the box `ref` is put on, followed as it changes; `first` until it is measured. While it
 * changes the box has `data-sizing`, so that what is in it goes with it instead of moving after it.
 */
export function useSize(first: Size): [ref: RefObject<HTMLDivElement | null>, size: Size] {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(first);
  useLayoutEffect(() => {
    const box = ref.current;
    if (box === null) {
      return undefined;
    }

    let settled: ReturnType<typeof setTimeout> | undefined;
    const measure = () => {
      box.dataset['sizing'] = '';
      clearTimeout(settled);
      settled = setTimeout(() => delete box.dataset['sizing'], SETTLED_MS);
      setSize({ width: box.clientWidth, height: box.clientHeight });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);

    return () => {
      clearTimeout(settled);
      observer.disconnect();
    };
  }, []);

  return [ref, size];
}
