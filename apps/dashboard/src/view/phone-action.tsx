import type { ReactNode } from 'react';

/** Holds the main button of a page. On a phone it stays above the places at the bottom while the page scrolls, and messages stand over it. */
export function PhoneAction({ children }: { children: ReactNode }) {
  return (
    <div data-phone-action="" className="max-md:sticky max-md:bottom-(--phone-end) max-md:z-9 max-md:-mx-4 max-md:mt-auto max-md:-mb-4 max-md:bg-linear-to-b max-md:from-transparent max-md:to-bg max-md:to-[16px] max-md:px-4 max-md:pt-4 max-md:pb-3">
      {children}
    </div>
  );
}
