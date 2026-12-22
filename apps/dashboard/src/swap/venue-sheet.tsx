import type { VenueId } from '@fair-fx/core';
import { useState } from 'react';
import { Dialog } from '../anthing/components/dialog/dialog';
import { venueName } from '../display/index.ts';
import { MainButton } from '../view/main-button.tsx';
import type { Offer } from './swap.types.ts';
import { VenueList } from './venue-list.tsx';

interface VenueSheetProps {
  readonly open: boolean;
  readonly asking: boolean;
  readonly offers: readonly Offer[];
  readonly code: string;
  readonly value: VenueId | null;
  readonly note: string;
  readonly onPick: (venue: VenueId | null) => void;
  readonly onClose: () => void;
}

/** The choice of the venue on a phone. It holds only once it is confirmed: closing the sheet changes nothing. */
export function VenueSheet({ open, asking, offers, code, value, note, onPick, onClose }: VenueSheetProps) {
  const [marked, setMarked] = useState<VenueId | null>(null);
  const shown = marked ?? value;
  const close = () => {
    setMarked(null);
    onClose();
  };

  const use = () => {
    onPick(shown);
    close();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Where it is swapped"
      actions={<MainButton kind="tonal" size="large" wide disabled={shown === null} onClick={use}>{shown === null ? 'No venue to use' : `Use ${venueName(shown)}`}</MainButton>}>
      <p className="m-0 mb-3">{note}</p>
      <div className="-mx-3 text-ink"><VenueList asking={asking} offers={offers} code={code} value={shown} onPick={setMarked} /></div>
    </Dialog>
  );
}
