'use client';

import { useState } from 'react';
import { Direction } from '@fair-fx/core';
import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { Card } from '../view/card.tsx';
import { MainButton } from '../view/main-button.tsx';
import { PageFrame } from '../view/page-frame.tsx';
import { UnlitMessage } from '../view/unlit-message.tsx';
import { useWallet, WalletStatus } from '../wallet/index.ts';
import { ContractRow } from './contract-row.tsx';
import type { AccountLimits } from './guard.ts';
import { LIMIT_CARD, LimitCard, LimitHead } from './limit-card.tsx';
import { NoLimitCard } from './no-limit-card.tsx';
import { RemoveDialog } from './remove-dialog.tsx';
import { TestnetNotice } from './testnet-notice.tsx';
import { useLimits } from './use-limits.ts';

const DIRECTIONS = [Direction.BaseToQuote, Direction.QuoteToBase] as const;
const CARDS = 'grid grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-3';

/** Both cards while the limits are read: the directions are known, and nothing else. */
export function LimitsShapes() {
  return (
    <div className={`${CARDS} md:min-h-[480px]`}>
      {DIRECTIONS.map((direction) => (
        <Card key={direction} className={LIMIT_CARD}>
          <LimitHead direction={direction} />
          <div className="grid animate-late gap-4 overflow-hidden max-md:min-h-[240px]" aria-hidden="true">
            <Skeleton shape="title" width={120} height={72} />
            {[280, 240, 260].map((width) => <Skeleton key={width} width={width} />)}
          </div>
        </Card>
      ))}
      <p role="status" className="sr-only">Reading your limits from the contract</p>
    </div>
  );
}

/** The limits of an account side by side. One button is lit, and only while there is no limit at all. */
export function LimitCards({ account, limits, onChanged }: { account: string; limits: AccountLimits; onChanged: () => void }) {
  const [removing, setRemoving] = useState<Direction | null>(null);
  const none = DIRECTIONS.every((direction) => limits[direction] === null);

  return (
    <>
      <div className={`${CARDS} ${none ? 'md:min-h-[480px]' : 'md:min-h-[600px]'}`}>
        {DIRECTIONS.map((direction, at) => {
          const terms = limits[direction];

          return terms === null
            ? <NoLimitCard key={direction} direction={direction} lit={none && at === 0} />
            : <LimitCard key={direction} account={account} direction={direction} terms={terms} onRemove={() => setRemoving(direction)} />;
        })}
      </div>
      <RemoveDialog account={account} direction={removing} onClose={() => setRemoving(null)} onChanged={onChanged} />
    </>
  );
}

/** The page of the limits: what the contract holds a swap of this wallet to, by direction. */
export function LimitsPage() {
  const { status, account, open } = useWallet();
  const [state, readAgain] = useLimits(account);
  const words = 'How far below the FX rate a swap may go. The fx_guard contract holds you to it.';

  return (
    <PageFrame title="Limits" phone="place" status={<p className="m-0 text-pretty text-ink-2">{words}</p>}>
      <TestnetNotice />
      {status === WalletStatus.None ? (
        <UnlitMessage title="Connect a wallet to see your limits" text="A limit belongs to an account on Stellar Testnet. FairFX reads it from the contract, and never holds your money or your key.">
          <MainButton size="large" icon="account_balance_wallet" onClick={open}>Connect wallet</MainButton>
        </UnlitMessage>
      ) : account !== null && state.status === 'failed' ? (
        <UnlitMessage title="Your limits could not be read" text="Testnet did not answer. Your limits stay in the contract, and it still holds every swap to them.">
          <MainButton size="large" icon="refresh" onClick={readAgain}>Try again</MainButton>
        </UnlitMessage>
      ) : account !== null && state.status === 'read' ? (
        <>
          <LimitCards key={account} account={account} limits={state.limits} onChanged={readAgain} />
          <ContractRow />
        </>
      ) : <LimitsShapes />}
    </PageFrame>
  );
}
