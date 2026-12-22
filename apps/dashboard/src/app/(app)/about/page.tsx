import { ReferencePath, SECONDS_PER_MINUTE, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import { apiUrl, EXPORT_DAYS, exportHref, readPairs } from '../../../api/index.ts';
import { formatAmount } from '../../../display/index.ts';
import { LinkButton } from '../../../view/link-button.tsx';
import { PageFrame } from '../../../view/page-frame.tsx';
import { REPOSITORY } from '../../../view/pages.constants.ts';
import { SignList } from '../../../view/sign-list.tsx';
import { TextCard } from '../../../view/text-card.tsx';

/** What FairFX measures, how, what it does not say, and the measurements themselves as CSV. */
export default async function AboutPage() {
  const answer = await readPairs().catch(() => undefined);
  const ladder = answer?.ladder ?? [];
  const pair = answer?.pairs[0]?.pair;
  const sizes = ladder.length < 2 ? 'a ladder of sizes' : `${ladder.length} sizes from ${formatAmount(ladder[0])} to ${formatAmount(ladder[ladder.length - 1])}`;

  return (
    <PageFrame title="About FairFX" phone="alone" status={<p className="m-0 text-ink-2">What it measures, and what it does not say</p>}>
      <div className="grid grid-cols-2 gap-4 max-lg:grid-cols-1 max-md:gap-3">
        <div className="flex flex-col gap-4 max-lg:contents">
          <TextCard title="What it measures">
            <p>
              A wallet that swaps USDC for EURC on Stellar gets the rate of whatever liquidity sits in one pool or order book at that moment. That is not the
              foreign exchange rate, and neither the wallet nor its user sees the difference. FairFX measures it, for every venue and every size, every 5
              minutes.
            </p>
          </TextCard>
          <TextCard title="How a number is made">
            <p>
              Every 5 minutes the collector asks SDEX, Soroswap and Aquarius what a swap would pay, at {sizes}. In the same run it reads the EUR to USD rate
              from the Reflector feed.
            </p>
            <p>The gap between the two is how much less, or more, the venue pays than the FX rate.</p>
          </TextCard>
          <TextCard title="The data" grow last>
            <p>
              Every stored quote is open, as CSV or through the{' '}
              <a className="rounded-[2px] text-ink underline-offset-3 focus-visible:outline-2 focus-visible:outline-ink" href={apiUrl(ReferencePath.Page, {}).toString()}>public API</a>. The code is
              open too, under Apache 2.0.
            </p>
            <div className="flex flex-wrap items-center gap-2 max-md:flex-col max-md:items-stretch">
              {pair === undefined ? null : <LinkButton href={exportHref(pair, new Date())} icon="download" download>Last {EXPORT_DAYS} days, CSV</LinkButton>}
              <LinkButton href={REPOSITORY} icon="open_in_new" kind="text">Source code</LinkButton>
            </div>
          </TextCard>
        </div>
        <div className="flex flex-col gap-4 max-lg:contents">
          <TextCard title="What a quote can also say">
            <SignList
              items={[
                { icon: 'route', name: 'No route', text: 'The venue had no way to make the swap at that size.' },
                { icon: 'error', tone: 'danger', name: 'Failed', text: 'The venue did not answer, or answered with an error.' },
                { icon: 'help', tone: 'warning', name: 'Not judged', text: `No FX rate from the last ${STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes. The amount is shown without a colour.` },
                { icon: 'schedule', name: 'Market closed', text: 'The FX rate does not move over the weekend. Venues are compared with the last one.' },
              ]}
            />
          </TextCard>
          <TextCard title="What it does not say" grow>
            <SignList
              items={[
                { icon: 'trending_flat', name: 'Quotes, not trades', text: 'A swap sent a moment later can pay another amount.' },
                { icon: 'balance', name: 'One coin is one unit of its currency', text: '1 USDC counts as 1 USD and 1 EURC as 1 EUR. A coin off its peg is not seen.' },
                { icon: 'timer', name: 'Every 5 minutes', text: 'A rate that lasts less than that can be missed.' },
                { icon: 'info', name: 'No promise', text: 'FairFX measures. It does not guarantee a rate.' },
              ]}
            />
          </TextCard>
        </div>
      </div>
    </PageFrame>
  );
}
