import { venueName } from '../display/index.ts';
import { VenueMark } from '../view/venue-mark.tsx';
import { Icon } from '../view/icon.tsx';
import { TEXT_LINK } from './limit-line.tsx';
import { Line } from './line.tsx';
import type { Offer } from './swap.types.ts';
import { gapWords } from './venue-words.ts';

/** The venue of the swap in one line, on a phone. */
export function VenueLine({ pick, asking, failed, onChange }: { pick: Offer | null; asking: boolean; failed: boolean; onChange: () => void }) {
  const none = failed ? 'The venues did not answer' : 'None can make this swap now';
  const gap = pick === null ? none : pick.gapBps === null ? 'Not judged' : `${gapWords(pick)}${pick.gapBps === 0 ? ' as' : ' than'} the FX rate`;

  return (
    <Line
      mark={pick === null ? <Icon name="route" className="text-ink-2" /> : <VenueMark venue={pick.venue} />}
      title={pick === null ? 'Where it is swapped' : `On ${venueName(pick.venue)}`}
      text={asking ? 'Asking each venue for a quote' : gap}>
      <button type="button" aria-label="Change the venue" onClick={onChange} className={`cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-body ${TEXT_LINK}`}>Change</button>
    </Line>
  );
}
