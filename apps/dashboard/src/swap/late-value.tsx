import { Skeleton } from '../anthing/components/skeleton/skeleton';

/** A value the network has not told yet: grey until it is there. */
export function LateValue({ value }: { value: string | null }) {
  return value === null ? <span className="inline-flex h-[20px] animate-late items-center"><Skeleton width={96} /><span className="sr-only">Being read</span></span> : value;
}
