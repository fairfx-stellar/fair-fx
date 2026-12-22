import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** The size of a box in pixels. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/** The size of the box `ref` is put on, followed as it changes; `first` until it is measured. */
export function useSize(first: Size): [ref: RefObject<HTMLDivElement | null>, size: Size] {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(first);
  useLayoutEffect(() => {
    const box = ref.current;
    if (box === null) {
      return undefined;
    }

    const measure = () => setSize({ width: box.clientWidth, height: box.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);

    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
