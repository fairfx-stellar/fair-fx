/** The stretches of `items` with no gap in them, in order: a line is drawn along each and never across a gap. */
export function runsOf<Item>(items: readonly (Item | null)[]): Item[][] {
  const runs: Item[][] = [[]];
  for (const item of items) {
    if (item === null) {
      runs.push([]);
    } else {
      runs[runs.length - 1].push(item);
    }
  }

  return runs.filter((run) => run.length > 0);
}
