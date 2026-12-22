import type { VenueId } from '@fair-fx/core';
import type { Offer, Terms } from './swap.types.ts';
import { PHONE_CARD } from './swap.classes.ts';
import { SwapPicture } from './swap-picture.tsx';

interface BothPicturesProps {
  readonly terms: Terms | null;
  readonly offers: readonly Offer[];
  readonly code: string;
  readonly lit: VenueId | null;
  /** Whether the numbers are on their way, `false` while there is nothing to ask. */
  readonly asking?: boolean;
  /** Whether a notice takes some of the height. */
  readonly short?: boolean;
}

/** The picture at the size of the screen: every venue with its words, or on a phone the venue of the swap alone. */
export function BothPictures({ terms, offers, code, lit, asking = terms === null, short = false }: BothPicturesProps) {
  return (
    <>
      <div className="max-md:hidden"><SwapPicture size={short ? 'short' : 'tall'} terms={terms} offers={offers} code={code} lit={lit} asking={asking} /></div>
      <div className={`md:hidden ${PHONE_CARD}`}><SwapPicture size="phone" terms={terms} offers={offers.filter(({ venue }) => venue === lit)} code={code} lit={lit} asking={asking} /></div>
    </>
  );
}
