/**
 * A share of runs with one decimal, cut and never rounded up, so that 100% means every run: 2,006 of 2,007
 * is 99.9%.
 */
export function shareWords(part: number, whole: number): string {
  return `${Math.floor((part / whole) * 1000) / 10}%`;
}
