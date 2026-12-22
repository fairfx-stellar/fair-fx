import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

/**
 * A choice kept in the page's address, as `param`: a link or a reload shows the same. Choosing shows at
 * once, while the server reads the page again. If that fails, the choice goes back to what is shown.
 */
export function useChoice(param: string, value: string): [shown: string, choose: (chosen: string) => void] {
  const router = useRouter();
  const path = usePathname();
  const query = useSearchParams();
  const [shown, show] = useOptimistic(value);

  const choose = (chosen: string) => {
    const next = new URLSearchParams(query);
    next.set(param, chosen);
    startTransition(() => {
      show(chosen);
      router.replace(`${path}?${next}`, { scroll: false });
    });
  };

  return [shown, choose];
}
