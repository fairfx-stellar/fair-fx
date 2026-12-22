import type { VenueId } from '@fair-fx/core';
import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { venueName } from '../display/index.ts';
import { FxLine } from '../view/fx-line.tsx';
import { VenueMark } from '../view/venue-mark.tsx';
import { money } from './figures.ts';
import { FloorZone } from './floor-zone.tsx';
import { PictureLabel } from './picture-label.tsx';
import { PICTURE_SIZES, placesOf } from './picture.ts';
import { type Offer, OfferState, type Terms } from './swap.types.ts';
import { VenueDrop } from './venue-drop.tsx';
import { gapWords } from './venue-words.ts';

interface SwapPictureProps {
  readonly size: keyof typeof PICTURE_SIZES;
  /** `null` while they are asked for: the lines stay unlit. */
  readonly terms: Terms | null;
  readonly offers: readonly Offer[];
  readonly code: string;
  /** The venue of the swap. It gives light. */
  readonly lit: VenueId | null;
  /** Whether the numbers are on their way. */
  readonly asking: boolean;
}

/** Where the points stand from the left end of the line, for one venue and for several. */
const ALONE = { tall: '40%', short: '40%', phone: '68%' } as const;

/** What the swap pays against the FX rate and the floor. All of it is also in words beside it. */
export function SwapPicture({ size, terms, offers, code, lit, asking }: SwapPictureProps) {
  const { fx, end } = PICTURE_SIZES[size];
  const fair = terms?.fair ?? null;
  const floor = terms?.floor ?? null;
  const shown = offers.filter(({ state, pays }) => pays !== null || state === OfferState.Asked);
  const { floorY, points, close } = placesOf(shown.map(({ gapBps }) => gapBps ?? 0), terms?.limitBps ?? 1, PICTURE_SIZES[size]);
  const parted = close && floor !== null;
  const side = shown.length === 1 ? ALONE[size] : null;

  return (
    <div aria-hidden="true" className={`relative ${size === 'phone' ? '[--scale:84px]' : '[--scale:92px] max-lg:[--scale:76px]'}`} style={{ height: end }}>
      {floor === null ? null : <FloorZone y={floorY} />}
      <PictureLabel name="FX rate" value={fair === null ? null : money(fair)} tone={fair === null ? 'text-ink-2' : 'text-accent'} y={fx} over={parted} />
      {floor === null ? null : <PictureLabel name="Your floor" value={money(floor)} tone="text-danger" y={parted ? fx + 16 : floorY} />}
      <FxLine lit={fair !== null} loading={asking} y={fx} className="right-0 left-(--scale)" />
      <div className="absolute inset-y-0 right-0 left-(--scale)">
        {shown.map((offer, at) => (
          <div key={offer.venue} className="absolute top-0" style={{ left: side ?? `calc(${(at * 100) / shown.length}% + 28px)` }}>
            {size === 'phone' ? null : (
              <div className="absolute top-0 -left-[8px] whitespace-nowrap">
                <p className="m-0 flex items-center gap-2 font-medium"><VenueMark venue={offer.venue} faded={fair === null} />{venueName(offer.venue)}</p>
                {offer.pays === null ? (
                  <div className="animate-late"><Skeleton width={96} /><Skeleton width={64} /></div>
                ) : (
                  <>
                    <p className="m-0 text-lead leading-[22px] font-medium tabular-nums max-lg:text-body">{money(offer.pays)} <span className="max-xl:hidden">{code}</span></p>
                    <p className={`m-0 tabular-nums ${offer.state === OfferState.UnderFloor ? 'text-danger' : 'text-ink-2'}`}>{gapWords(offer)}</p>
                  </>
                )}
              </div>
            )}
            {fair === null || offer.pays === null ? null : <VenueDrop venue={offer.venue} fxY={fx} y={points[at]} lit={offer.venue === lit} />}
          </div>
        ))}
      </div>
    </div>
  );
}
