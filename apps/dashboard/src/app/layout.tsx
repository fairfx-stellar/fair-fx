import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../anthing/components/theme/theme.css';
import './app.css';
import { readPairs } from '../api/index.ts';
import { pairSlug } from '../display/index.ts';
import { Shell } from '../view/shell.tsx';

export const metadata: Metadata = {
  title: 'FairFX: is this rate fair?',
  description: 'What each Stellar venue pays for a stablecoin swap, against the FX rate, measured every 5 minutes.',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Without the pairs the sidebar still leads to the overview and to the page about FairFX.
  const pairs = await readPairs().then((answer) => answer.pairs, () => []);
  const pages = [
    { title: 'Overview', href: '/' },
    ...pairs.flatMap((pair) => [
      { title: pair.pair, href: `/pair/${pairSlug(pair.pair)}` },
      { title: 'History', href: `/pair/${pairSlug(pair.pair)}/history` },
    ]),
  ];

  return (
    <html lang="en" data-look="plain" className="h-full">
      <body className="m-0 h-full bg-page font-sans text-body leading-body text-ink">
        <Shell pages={pages} more={[{ title: 'About', href: '/about' }]}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
