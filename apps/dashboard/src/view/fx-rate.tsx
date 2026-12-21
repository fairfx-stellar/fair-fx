import type { RatesReference } from '@fair-fx/api-schema';
import { Group } from '../anthing/components/group/group';
import { clockTime, formatAmount, RATE_DIGITS } from '../display/index.ts';

/** The number itself, as large as the card allows; the line under it says where it came from. */
const FIGURE = 'm-0 text-[length:min(var(--anth-display-size),8.5cqi)] leading-tight font-display text-balance';
const NOTE = 'mt-2 mb-0 leading-normal text-pretty text-ink-2';

/** The FX rate every quote is compared with, the number the overview leads with, and when it was set. */
export function FxRate({ reference }: { reference: RatesReference | null }) {
  return (
    <Group title="FX rate" padded>
      {reference === null ? (
        <>
          <p className={FIGURE}>No FX rate</p>
          <p className={NOTE}>This run read no FX rate, so no quote is judged.</p>
        </>
      ) : (
        <>
          <p className={FIGURE}>
            1 {reference.symbol} = {formatAmount(reference.rate, RATE_DIGITS)} USD
          </p>
          <p className={NOTE}>
            From the Reflector feed, set at <time dateTime={reference.oracle_time}>{clockTime(reference.oracle_time)}</time>.
            Each venue is compared with what the swap is worth at this rate.
          </p>
        </>
      )}
    </Group>
  );
}
