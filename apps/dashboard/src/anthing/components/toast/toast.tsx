import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import "../theme/theme.css";
import "./toast.css";

/** Reading time: a base to notice it, then a little for each character. An action needs longer. */
const BASE = 3000;
const PER_CHARACTER = 50;
const FOR_ACTION = 4000;
/** More at once are not read: the oldest leaves. */
const MOST = 3;

type Action = { label: string; run: () => void };
type Note = { id: number; text: string; action?: Action };

let notes: Note[] = [];
let count = 0;
const listeners = new Set<() => void>();
const NONE: Note[] = [];

function set(next: Note[]) {
  notes = next;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const remove = (id: number) => set(notes.filter((note) => note.id !== id));

/** Says what just happened, with at most one action, such as Undo. Put one `<Toasts />` in the app. */
export function toast(text: string, action?: Action) {
  set([...notes, { id: ++count, text, action }].slice(-MOST));
}

export function Toasts({ label = "Messages" }: { label?: string }) {
  const shown = useSyncExternalStore(subscribe, () => notes, () => NONE);
  const [held, setHeld] = useState(false);
  return (
    <section
      className="anth-toasts"
      aria-label={label}
      aria-live="polite"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {shown.map((note) => (
        <Toast key={note.id} note={note} held={held} />
      ))}
    </section>
  );
}

function Toast({ note, held }: { note: Note; held: boolean }) {
  const { id, text, action } = note;
  const [leaving, setLeaving] = useState(false);
  const left = useRef(BASE + text.length * PER_CHARACTER + (action ? FOR_ACTION : 0));

  // The time stands still while a pointer or the focus is on the messages.
  useEffect(() => {
    if (held || leaving) return;
    const from = performance.now();
    const timer = setTimeout(() => setLeaving(true), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= performance.now() - from;
    };
  }, [held, leaving]);

  return (
    <div className="anth-toast" data-leaving={leaving} onAnimationEnd={() => leaving && remove(id)}>
      <span>{text}</span>
      {action && (
        <button
          type="button"
          disabled={leaving}
          onClick={() => {
            action.run();
            setLeaving(true);
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
