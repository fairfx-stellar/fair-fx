import { ageWords, clockTime } from '../display/index.ts';

/** When the numbers on the page were measured: "Measured at 04:21 UTC, 2 min ago". */
export function RunLine({ runTime }: { runTime: string }) {
  return (
    <p className="page-when">
      Measured at <time dateTime={runTime}>{clockTime(runTime)}</time>, {ageWords(runTime, new Date())}
    </p>
  );
}
