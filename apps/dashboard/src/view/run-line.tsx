import { ageWords, clockTime } from '../display/index.ts';

/** When the numbers on the page were measured: "Measured at 04:21 UTC, 2 min ago". */
export function RunLine({ runTime }: { runTime: string }) {
  return (
    <p className="m-0 text-caption leading-normal text-ink-2">
      Measured at <time dateTime={runTime}>{clockTime(runTime)}</time>, {ageWords(runTime, new Date())}
    </p>
  );
}
