/** Said only when an answer takes seconds: the API stops while nobody asks it, and the first to ask waits for it to start. */
export function SlowNote() {
  return <span className="animate-slow"> The first visit in a while takes a few seconds.</span>;
}
