import { Switch } from '../anthing/components/switch/switch';
import { countWords } from '../display/index.ts';
import { VenueMark } from '../view/venue-mark.tsx';

/** The catalog's switch in the size of the drawing. */
const LOOK = '[&_label]:gap-4! [&_label]:p-0! [&_.anth-switch-help]:text-body! [&_input]:h-[32px]! [&_input]:w-[52px]! [&_input]:[--inset:4px]! [&_input]:[--knob:24px]! [&_input]:[--track:32px]!';

interface VenueSwitchProps {
  readonly on: boolean;
  /** How many contracts were allowed elsewhere. They stay. */
  readonly others: number;
  readonly wrong: string | undefined;
  readonly onChange: (on: boolean) => void;
}

/** Whether the contract may call Soroswap. The other venues need no permission, or cannot have one yet. */
export function VenueSwitch({ on, others, wrong, onChange }: VenueSwitchProps) {
  const kept = others === 0 ? '' : ` ${countWords(others, 'other contract')} you allowed elsewhere ${others === 1 ? 'stays' : 'stay'} allowed.`;

  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-4">
      <VenueMark venue="soroswap" />
      <div className={LOOK}>
        <Switch label="Let the contract call Soroswap" help={`SDEX needs no switch: your floor goes with the payment. Aquarius comes later.${kept}`} checked={on} onChange={onChange} />
      </div>
      <p role="status" className="col-start-2 m-0 text-danger empty:hidden">{wrong}</p>
    </div>
  );
}
