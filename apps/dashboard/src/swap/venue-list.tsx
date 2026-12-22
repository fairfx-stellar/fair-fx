import type { VenueId } from '@fair-fx/core';
import { useId } from 'react';
import type { Offer } from './swap.types.ts';
import { VenueRow } from './venue-row.tsx';

interface VenueListProps {
  readonly asking: boolean;
  readonly offers: readonly Offer[];
  readonly code: string;
  readonly value: VenueId | null;
  readonly onPick: (venue: VenueId) => void;
}

/** The venues, one of which is picked. Arrow keys move the choice. */
export function VenueList({ asking, offers, code, value, onPick }: VenueListProps) {
  const group = useId();

  return (
    <div role="radiogroup" aria-label="Where it is swapped" className="grid gap-2">
      {offers.map((offer) => <VenueRow asking={asking} key={offer.venue} offer={offer} code={code} group={group} on={offer.venue === value} onPick={() => onPick(offer.venue)} />)}
    </div>
  );
}
