import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import "../../components/theme/theme.css";
import "./split.css";

export type SplitProps = {
  /** `list`: items with pictures. `nav`: sections by name, narrower. `aside`: the list on the far side, for what belongs to the page. */
  variant?: "list" | "nav" | "aside";
  list: ReactNode;
  listLabel: string;
  children: ReactNode;
  detailLabel: string;
  /** On a phone one of the two is on screen. True shows the detail. */
  open: boolean;
  /** Asked to go back to the list, on a phone. */
  onBack: () => void;
  backLabel?: string;
  /** The detail holds cards (`Group`), so it lies one level lower than they do. */
  ground?: boolean;
};

/** A list and what is open from it. Side by side where there is room, one over the other on a phone. */
export function Split({
  variant = "list",
  list,
  listLabel,
  children,
  detailLabel,
  open,
  onBack,
  backLabel = "Back",
  ground,
}: SplitProps) {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const was = useRef(open);

  // The pane that leaves takes the focus with it, so hand it to the one that comes. `checkVisibility`
  // is false for the back button where both panes are on screen: nothing has left there.
  useEffect(() => {
    if (was.current === open) return;
    was.current = open;
    if (!back.current?.checkVisibility()) return;
    if (open) back.current.focus({ preventScroll: true });
    else box.current?.querySelector<HTMLElement>('.anth-split-list [aria-current="true"]')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className="anth-split-room">
      <div ref={box} className="anth-split" data-variant={variant} data-open={open} data-ground={ground}>
        <nav className="anth-split-list" aria-label={listLabel}>
          {list}
        </nav>
        <main className="anth-split-detail" aria-label={detailLabel}>
          <button ref={back} type="button" className="anth-split-back" onClick={onBack}>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="m12.5 4-6 6 6 6" />
            </svg>
            {backLabel}
          </button>
          {children}
        </main>
      </div>
    </div>
  );
}
