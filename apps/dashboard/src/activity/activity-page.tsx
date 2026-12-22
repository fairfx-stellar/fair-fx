'use client';

import { useMemo, useState } from 'react';
import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { shortId } from '../chain/index.ts';
import { Card } from '../view/card.tsx';
import { MainButton } from '../view/main-button.tsx';
import { MainLink } from '../view/main-link.tsx';
import { PageFrame } from '../view/page-frame.tsx';
import { PhoneAction } from '../view/phone-action.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { UnlitMessage } from '../view/unlit-message.tsx';
import { useWallet, WalletStatus } from '../wallet/index.ts';
import { newestFirst } from './activity-days.ts';
import { ActivityDaysList } from './activity-days-list.tsx';
import { ActivityFilter, isShown, NOTHING_WORDS } from './activity-filter.ts';
import { ActivityFilters } from './activity-filters.tsx';
import { ActivityTable } from './activity-table.tsx';
import type { ActivityEntry } from './activity.types.ts';
import { useActivity } from './use-activity.ts';
import { useSettled } from './use-settled.ts';

const KEPT_HERE = 'FairFX keeps this list only in this browser, so what you did elsewhere is not in it. Times are in UTC.';

/** The entries the filter leaves: a table where there is room, else a card for each day. */
export function ActivityEntries({ entries, filter, onAll }: { entries: readonly ActivityEntry[]; filter: ActivityFilter; onAll: () => void }) {
  // The names of the days are those of the moment the page was opened.
  const [now] = useState(() => Date.now());
  const shown = newestFirst(entries).filter((entry) => isShown(entry, filter));

  return (
    <>
      <p role="status" className="sr-only">{shown.length} of {entries.length} shown</p>
      {shown.length === 0 ? (
        <Card className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-7 text-center">
          <h2 className="m-0 font-neon text-[24px] font-normal">{NOTHING_WORDS[filter]}</h2>
          <PlainButton onClick={onAll}>Show all</PlainButton>
        </Card>
      ) : (
        <>
          <Card label="Swaps and limits" className="flex-1 px-6 pt-3 pb-[20px] max-xl:hidden"><ActivityTable entries={shown} /></Card>
          <div className="grid gap-5 xl:hidden"><ActivityDaysList entries={shown} now={now} /></div>
        </>
      )}
      <p className="m-0 px-2 text-caption text-pretty text-ink-2">{KEPT_HERE}</p>
    </>
  );
}

/** The swaps and the limits of the wallet, as this browser kept them. */
export function ActivityPage() {
  const { status, account, open } = useWallet();
  const entries = useActivity(account);
  const [filter, setFilter] = useState(ActivityFilter.All);
  useSettled(account, entries);
  const filters = useMemo(() => <ActivityFilters value={filter} onChoose={setFilter} />, [filter]);
  const whose = account === null ? null : <p className="m-0 text-ink-2 max-xl:hidden">Swaps and limits of {shortId(account)} on Testnet</p>;

  return (
    <PageFrame title="Activity" phone="place" status={whose} choices={entries.length === 0 ? undefined : filters}>
      {status === WalletStatus.Starting ? (
        <Card className="flex-1 px-6 py-5">
          <div className="grid animate-late gap-5" aria-hidden="true">{[0, 1, 2, 3].map((at) => <Skeleton key={at} height={28} />)}</div>
        </Card>
      ) : account === null ? (
        <UnlitMessage title="Connect a wallet to see its activity" text="The list goes with your account, and it is kept only in this browser.">
          <PhoneAction><div className="grid"><MainButton size="large" icon="account_balance_wallet" onClick={open}>Connect wallet</MainButton></div></PhoneAction>
        </UnlitMessage>
      ) : entries.length === 0 ? (
        <UnlitMessage title={NOTHING_WORDS[ActivityFilter.All]} text="Your swaps show here with what you got against the FX rate, and the ones your limit stopped. The list is kept only in this browser.">
          <PhoneAction><div className="grid"><MainLink size="large" icon="swap_horiz" href="/swap">Make a swap</MainLink></div></PhoneAction>
        </UnlitMessage>
      ) : <ActivityEntries entries={entries} filter={filter} onAll={() => setFilter(ActivityFilter.All)} />}
    </PageFrame>
  );
}
