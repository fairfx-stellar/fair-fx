import { useEffect, useId, useRef } from "react";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import "../theme/theme.css";
import "./dialog.css";

/** A sheet let go past this share of its height, or faster than this many pixels a millisecond, closes. */
const CLOSE_SHARE = 0.35;
const CLOSE_SPEED = 0.6;

export type DialogProps = {
  open: boolean;
  /** Asked to close: Escape, a tap outside, a sheet pulled down. Set `open` to false here. */
  onClose: () => void;
  /** The question or the task, in the words of the main action: "Delete this trip?" */
  title: string;
  /** Holds text the person typed, or asks about a loss: a tap outside or a pull does not close it. */
  locked?: boolean;
  /** Buttons. The safe one first: it takes the focus. */
  actions: ReactNode;
  children?: ReactNode;
};

/** One question or short task over the screen. Centred where there is room, a sheet on a phone. */
export function Dialog({ open, onClose, title, locked, actions, children }: DialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const pull = useRef<{ y: number; at: number }>(undefined);

  useEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  function tapOutside(event: MouseEvent<HTMLDialogElement>) {
    // Letting go outside after selecting text inside is not a tap outside.
    if (!locked && pressedOutside.current && event.target === event.currentTarget) onClose();
  }

  function grab(event: PointerEvent<HTMLElement>) {
    if (locked) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pull.current = { y: event.clientY, at: event.timeStamp };
    dialog.current!.dataset.pulled = "true";
  }

  function move(event: PointerEvent<HTMLElement>) {
    if (!pull.current) return;
    const by = event.clientY - pull.current.y;
    // Upward the sheet only gives a little, so the edge can be felt.
    dialog.current!.style.setProperty("--pull", `${by > 0 ? by : -Math.sqrt(-by)}px`);
  }

  function drop(event: PointerEvent<HTMLElement>) {
    const from = pull.current;
    if (!from) return;
    pull.current = undefined;
    const element = dialog.current!;
    delete element.dataset.pulled;
    element.style.removeProperty("--pull");
    const by = event.clientY - from.y;
    const speed = by / Math.max(1, event.timeStamp - from.at);
    if (event.type === "pointerup" && (by > element.offsetHeight * CLOSE_SHARE || speed > CLOSE_SPEED)) onClose();
  }

  return (
    <dialog
      ref={dialog}
      className="anth-dialog"
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => open && onClose()}
      onPointerDown={(event) => (pressedOutside.current = event.target === event.currentTarget)}
      onClick={tapOutside}
    >
      <div className="anth-dialog-body">
        <header onPointerDown={grab} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
          {!locked && <span className="anth-dialog-grip" aria-hidden="true" />}
          <h2 id={id}>{title}</h2>
        </header>
        <div className="anth-dialog-content">{children}</div>
        <footer>{actions}</footer>
      </div>
    </dialog>
  );
}
