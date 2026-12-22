import { percentOf } from '../display/index.ts';

/** A value of the scale as a reader says it: "1% less" for -100, "0.5% more" for 50. */
export function shortPercent(bps: number): string {
  return `${percentOf(bps)} ${bps < 0 ? 'less' : 'more'}`;
}
