import type { RatesReference } from '@fair-fx/api-schema';
import { Group } from '../anthing/components/group/group';
import { clockTime, formatAmount, RATE_DIGITS } from '../display/index.ts';

/** The FX rate every quote is compared with, the number the overview leads with, and when it was set. */
export function FxRate({ reference }: { reference: RatesReference | null }) {
  return (
    <Group title="FX rate" padded>
      {reference === null ? (
        <>
          <p className="figure">No FX rate</p>
          <p className="figure-note">This run read no FX rate, so no quote is judged.</p>
        </>
      ) : (
        <>
          <p className="figure">
            1 {reference.symbol} = {formatAmount(reference.rate, RATE_DIGITS)} USD
          </p>
          <p className="figure-note">
            From the Reflector feed, set at <time dateTime={reference.oracle_time}>{clockTime(reference.oracle_time)}</time>.
            Each venue is compared with what the swap is worth at this rate.
          </p>
        </>
      )}
    </Group>
  );
}
