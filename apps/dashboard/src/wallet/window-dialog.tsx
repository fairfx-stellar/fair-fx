'use client';

import { Dialog } from '../anthing/components/dialog/dialog';
import { MainButton } from '../view/main-button.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { Sheet } from '../view/sheet.tsx';
import type { WindowAsk } from './use-window-ask.ts';

/** Asks for the click that opens the window of a wallet, once there is something to sign. */
export function WindowDialog({ name, asked: { open, agree, refuse } }: { name: string; asked: WindowAsk }) {
  return (
    <Sheet>
      <Dialog
        open={open}
        onClose={refuse}
        title={`Ready to sign in ${name}`}
        actions={
          <>
            <PlainButton onClick={refuse}>Do not sign</PlainButton>
            <MainButton icon="open_in_new" onClick={agree}>Open {name}</MainButton>
          </>
        }>
        <p className="m-0">{name} opens in a window of its own, and the browser only allows that right after a click. Nothing is sent until you sign there.</p>
      </Dialog>
    </Sheet>
  );
}
