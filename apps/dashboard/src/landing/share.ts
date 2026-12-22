/** `part` of `whole` as a place in a picture that stretches: "66.67%". */
export function share(part: number, whole: number): string {
  return `${((part / whole) * 100).toFixed(2)}%`;
}
