const MOVES = 'transition-[top] duration-(--anth-screen) ease-settle';

/** The part of the picture under the floor: a swap that would land there is undone. */
export function FloorZone({ y }: { y: number }) {
  return (
    <>
      <div className={`absolute right-0 bottom-0 left-(--scale) rounded-b-box bg-linear-to-b from-undone to-undone-low ${MOVES}`} style={{ top: y }} />
      <div className={`absolute right-0 left-(--scale) h-[1.5px] bg-[repeating-linear-gradient(90deg,var(--color-danger)_0_6px,transparent_6px_12px)] ${MOVES}`} style={{ top: y }} />
      <p className="absolute bottom-[10px] left-[calc(var(--scale)+12px)] m-0 text-caption text-danger">Undone below your floor</p>
    </>
  );
}
