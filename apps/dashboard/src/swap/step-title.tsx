import { useEffect, useRef } from 'react';
import { STEP_TITLE } from './swap.classes.ts';

/**
 * The heading of a step that took the place of another: it takes the focus, so that a screen reader starts
 * there. `look` where it is not the title of a card, and no `focus` for a page that just opened.
 */
export function StepTitle({ look = STEP_TITLE, focus = true, children }: { look?: string; focus?: boolean; children: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) {
      title.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [focus]);

  return <h2 ref={title} tabIndex={-1} className={look}>{children}</h2>;
}
