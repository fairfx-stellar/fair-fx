/** Where `size` sits between the first and the last rung, 0 to 1: each step of ten takes the same room. */
export function sizeShare(size: string, ladder: readonly string[]): number {
  const [first, last] = [Number(ladder[0]), Number(ladder[ladder.length - 1])];

  return first === last ? 0 : Math.log(Number(size) / first) / Math.log(last / first);
}
