const NICE_STEPS = [1, 2, 2.5, 5, 10];

/** Round values from `min` to `max`, about `count` of them, that cover both: 0, 50, 100. */
export function valueTicks(min: number, max: number, count: number): number[] {
  if (min === max) {
    return [min];
  }

  const rough = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = (NICE_STEPS.find((nice) => nice * power >= rough) ?? 10) * power;
  const ticks: number[] = [];
  for (let at = Math.floor(min / step) * step; at < max + step; at += step) {
    ticks.push(Number(at.toFixed(10)));
  }

  return ticks;
}

/** The times from `fromMs` to `toMs` that fall on a whole `stepMs` in UTC, for the time axis. */
export function timeTicks(fromMs: number, toMs: number, stepMs: number): number[] {
  const ticks: number[] = [];
  for (let at = Math.ceil(fromMs / stepMs) * stepMs; at <= toMs; at += stepMs) {
    ticks.push(at);
  }

  return ticks;
}
