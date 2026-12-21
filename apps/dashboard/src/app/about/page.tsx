import { SECONDS_PER_MINUTE, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import { Group } from '../../anthing/components/group/group';
import { apiUrl, exportLinks, readPairs } from '../../api/index.ts';
import { formatAmount } from '../../display/index.ts';
import { PageHead } from '../../view/page-head.tsx';
import { Page, Prose } from '../../view/page.tsx';

const REPOSITORY = 'https://github.com/fairfx-stellar/fair-fx';

/** What FairFX measures, how, what it does not, and the measurements themselves as CSV. */
export default async function AboutPage() {
  const answer = await readPairs().catch(() => undefined);
  const ladder = answer?.ladder ?? [];
  const pair = answer?.pairs[0]?.pair;
  const sizes = ladder.length < 2 ? 'a ladder of sizes' : `${ladder.length} sizes, from ${formatAmount(ladder[0] ?? '')} to ${formatAmount(ladder.at(-1) ?? '')}`;

  return (
    <Page narrow>
      <PageHead title="About FairFX" />
      <Group title="What it measures" padded>
        <Prose>
          <p>
            A wallet that swaps USDC for EURC on Stellar gets the rate of whatever liquidity sits in one pool or order book at that moment. That is not the
            foreign exchange rate, and neither the wallet nor its user sees the difference. FairFX measures it, for every venue and every size, every 5
            minutes.
          </p>
        </Prose>
      </Group>
      <Group title="How a number is made" padded>
        <Prose>
          <p>
            Every 5 minutes the collector asks SDEX, with the Classic AMM, Soroswap and Aquarius what a swap would pay, at {sizes}. In the same run it reads
            the EUR to USD rate from the Reflector FX feed: what the amount is worth in the other currency.
          </p>
          <p>
            The gap between the two is the shortfall: how much less, or more, the venue pays than the FX rate, as a percentage. Hover a number for it in basis
            points, with the amount the venue quoted. A venue is coloured within the limit you pick, 0.5%, 1% or 2%, or over it.
          </p>
        </Prose>
      </Group>
      <Group title="What a number can also say" padded>
        <Prose>
          <ul>
            <li><strong>No route</strong>: the venue had no way to make the swap at that size.</li>
            <li><strong>Failed</strong>: the venue did not answer, or answered with an error.</li>
            <li><strong>Not judged</strong>: the run read no recent FX rate, or it is more than {STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes old. The amount is shown, without a colour.</li>
            <li><strong>Market closed</strong>: over the weekend the FX rate does not move. Venues still quote and are still compared with the last rate.</li>
          </ul>
        </Prose>
      </Group>
      <Group title="What it does not say" padded>
        <Prose>
          <ul>
            <li>Quotes, not executed trades: a swap sent a moment later can pay another amount.</li>
            <li>Each stablecoin is taken at its currency: 1 USDC as 1 USD, 1 EURC as 1 EUR. A coin off its peg is not seen.</li>
            <li>A run every 5 minutes: a rate that lasts less than that can be missed.</li>
            <li>The history starts when the collector did, in late November 2026.</li>
            <li>FairFX measures; it does not promise a rate.</li>
          </ul>
        </Prose>
      </Group>
      <Group title="The data" padded>
        <Prose>
          {pair === undefined ? null : (
            <ul>
              {exportLinks(pair, new Date()).map((link) => (
                <li key={link.href}>
                  <a href={link.href} download>{link.label}</a>: every stored quote of {pair}, as CSV
                </li>
              ))}
            </ul>
          )}
          <p>
            The same numbers come from the public API, described at <a href={apiUrl('/v1/docs', {}).toString()}>its reference</a>. The API limits how many
            files each address can download in an hour. The code is open, under the Apache 2.0 licence, at <a href={REPOSITORY}>{REPOSITORY.replace('https://', '')}</a>.
          </p>
        </Prose>
      </Group>
    </Page>
  );
}
