import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { FormPart } from './limit-form-card.tsx';

/** The form while the limit that fills it in is read. */
export function FormShapes() {
  return (
    <section className="flex flex-col gap-[20px] rounded-card bg-surface-1 px-6 pt-1 pb-6 md:min-h-[640px] max-md:contents">
      <p role="status" className="sr-only">Reading your limit from the contract</p>
      {[96, 56, 160].map((height, at) => (
        <FormPart key={height} className={at === 0 ? 'max-md:-order-5' : 'max-md:-order-3'}>
          <div className="grid animate-late gap-4" aria-hidden="true">
            <Skeleton width={220} />
            <div className="overflow-hidden rounded-box"><Skeleton height={height} /></div>
          </div>
        </FormPart>
      ))}
    </section>
  );
}
