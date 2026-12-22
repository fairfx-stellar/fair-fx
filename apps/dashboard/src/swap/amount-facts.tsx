import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { countWords } from '../display/index.ts';
import { Facts } from '../view/facts.tsx';
import { feeWords } from './fees.ts';
import { money } from './figures.ts';
import { rateAgeMinutes } from './market-words.ts';
import { fxRate, yourRate } from './rates.ts';
import type { SwapNow } from './swap-now.ts';

/** The numbers under the picture, for the picked venue. */
export function AmountFacts({ now: { situation, terms, pick }, amount }: { now: SwapNow; amount: string | null }) {
  const { reading, tokens } = situation;
  if (amount === null) {
    return null;
  }

  if (reading === null || terms === null) {
    return (
      <div className="grid gap-[14px] animate-late" aria-hidden="true">
        {[110, 140, 110, 140].map((width, at) => <div key={at} className="flex h-[20px] items-center justify-between"><Skeleton width={width} /><Skeleton width={80} /></div>)}
      </div>
    );
  }

  const age = rateAgeMinutes(reading.report);
  const rate = terms.fair === null ? null : fxRate(reading.report);
  const facts = [
    ...(pick?.pays == null ? [] : [{ name: 'Your rate', value: yourRate(tokens, amount, pick.pays) }]),
    { name: 'FX rate', value: rate ?? (age === null ? 'Not known' : `${countWords(age, 'minute')} old`) },
    ...(pick === null ? [] : [{ name: 'Network fee', value: feeWords(pick.venue) }]),
  ];

  return (
    <div className="grid gap-[14px]">
      <Facts facts={facts} className="gap-[14px]" />
      <hr className="m-0 h-px border-0 bg-outline-low" />
      <Facts facts={[{ name: 'You get at least', value: terms.floor === null ? 'Not known' : `${money(terms.floor)} ${tokens.output.code}`, strong: true }]} />
    </div>
  );
}
