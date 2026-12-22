import { Fiat, type PinnedAsset } from '@fair-fx/core';

const SIGNS: Record<string, string> = { [Fiat.Usd]: '$', [Fiat.Eur]: '€' };

/** The sign of the currency a token stands for. Neutral: colour belongs to the FX rate, the limit and the venues. */
export function Coin({ token }: { token: PinnedAsset }) {
  return (
    <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-picked text-lead leading-none font-medium text-ink" aria-hidden="true">
      {SIGNS[token.fiat] ?? token.code.slice(0, 1)}
    </span>
  );
}
