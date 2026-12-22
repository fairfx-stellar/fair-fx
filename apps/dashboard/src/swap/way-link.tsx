import { Icon } from '../view/icon.tsx';
import { VenueMark } from '../view/venue-mark.tsx';
import { type Way, wayText, wayTitle } from './ways.ts';

/** A swap that would go through now. Taking it fills it in, to be looked at and signed like any other. */
export function WayLink({ way, input, output, onTake }: { way: Way; input: string; output: string; onTake: () => void }) {
  return (
    <button
      type="button"
      onClick={onTake}
      className="box-border flex min-h-[72px] w-full cursor-pointer items-center gap-4 rounded-box border-0 bg-surface-2 px-4 py-3 text-left font-[inherit] text-body text-ink transition-colors duration-(--anth-press) hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-ink max-md:px-3">
      <VenueMark venue={way.venue} />
      <span className="grid min-w-0 flex-1">
        <span className="font-medium">{wayTitle(way, input)}</span>
        <span className="text-pretty text-ink-2">{wayText(way, output)}</span>
      </span>
      <Icon name="chevron_right" size={24} className="text-ink-2" />
    </button>
  );
}
