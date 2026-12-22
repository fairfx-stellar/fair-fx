import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { venueName } from '../display/index.ts';
import { VenueMark } from '../view/venue-mark.tsx';
import { money } from './figures.ts';
import { isOpen } from './offers.ts';
import { type Offer, OfferState } from './swap.types.ts';
import { gapWords, wayWords } from './venue-words.ts';

interface VenueRowProps {
  readonly offer: Offer;
  /** The code of the token it pays. */
  readonly code: string;
  readonly group: string;
  /** Whether its price is on its way. */
  readonly asking: boolean;
  readonly on: boolean;
  readonly onPick: () => void;
}

/** One venue to swap on: how the floor holds there, what it pays and how fair that is. */
export function VenueRow({ offer, code, group, asking, on, onPick }: VenueRowProps) {
  const open = isOpen(offer);
  const asked = offer.state === OfferState.Asked;
  const ring = on ? 'border-accent' : open || asked ? 'border-ink-2' : 'border-outline-low';

  return (
    <label className={`flex min-h-[76px] items-center gap-4 rounded-box px-4 transition-colors duration-(--anth-press) select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink max-md:px-3 ${on ? 'bg-picked' : open ? 'hover:bg-layer-hover' : ''} ${open ? 'cursor-pointer' : ''}`}>
      <input type="radio" className="sr-only" name={group} checked={on} disabled={!open} onChange={onPick} />
      <span className={`box-border flex size-[20px] shrink-0 items-center justify-center rounded-full border-2 border-solid ${ring}`} aria-hidden="true">
        {on ? <span className="size-[10px] rounded-full bg-accent" /> : null}
      </span>
      <span className="grid min-w-0 flex-1">
        <span className={`flex items-center gap-2 text-lead leading-[1.375] font-medium ${open || asked ? '' : 'text-ink-2'}`}>
          <VenueMark venue={offer.venue} />
          {venueName(offer.venue)}
        </span>
        <span className="text-pretty text-ink-2">{wayWords(offer)}</span>
      </span>
      {asked && asking ? <span className="animate-late" aria-hidden="true"><Skeleton width={96} /></span> : null}
      {offer.pays === null ? null : (
        <span className="grid justify-items-end whitespace-nowrap tabular-nums">
          <span className={`text-lead leading-[1.375] font-medium ${open ? '' : 'text-ink-2'}`}>{money(offer.pays)} {code}</span>
          <span className={offer.state === OfferState.UnderFloor ? 'text-danger' : 'text-ink-2'}>{gapWords(offer)}</span>
        </span>
      )}
    </label>
  );
}
