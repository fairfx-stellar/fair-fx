import { useEffect, useState } from 'react';

/** A smaller cut of the page than this is a bar of the browser, not the keys. */
const LEAST_KEYS = 120;

/** How high the keys of a phone stand over the page, in pixels, so that the main button can stay above them. 0 without them. */
export function useKeyRoom(): number {
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const view = window.visualViewport;
    if (view === null) {
      return;
    }

    const measure = () => {
      const covered = Math.round(window.innerHeight - view.height - view.offsetTop);
      setRoom(view.scale === 1 && covered > LEAST_KEYS ? covered : 0);
    };

    view.addEventListener('resize', measure);
    view.addEventListener('scroll', measure);

    return () => {
      view.removeEventListener('resize', measure);
      view.removeEventListener('scroll', measure);
    };
  }, []);

  return room;
}
