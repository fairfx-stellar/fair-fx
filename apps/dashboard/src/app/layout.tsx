import type { Metadata, Viewport } from 'next';
import { Roboto, Tilt_Neon } from 'next/font/google';
import type { ReactNode } from 'react';
import '../anthing/components/theme/theme.css';
import './app.css';
import { FIRST_PAIR, pairSlug } from '../display/index.ts';
import { Shell } from '../view/shell.tsx';

/** The pair the rail leads to. It is not asked of the API: every page would wait for that answer, with nothing on screen. */
const HOME = `/pair/${pairSlug(FIRST_PAIR.pair)}`;

const roboto = Roboto({ subsets: ['latin'], variable: '--font-roboto' });
const tilt = Tilt_Neon({ subsets: ['latin'], variable: '--font-tilt' });

export const metadata: Metadata = {
  title: 'FairFX: is this rate fair?',
  description: 'What each Stellar venue pays for a stablecoin swap, against the FX rate, measured every 5 minutes.',
};

export const viewport: Viewport = { themeColor: '#0b0a10', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-look="fairfx" className={`${roboto.variable} ${tilt.variable}`}>
      <body className="m-0 bg-bg font-sans text-body text-ink antialiased">
        <Shell
          pages={[
            { title: 'Overview', href: '/', icon: 'dashboard' },
            { title: 'Compare', href: HOME, icon: 'table_chart' },
            { title: 'History', href: `${HOME}/history`, icon: 'show_chart' },
          ]}
          more={[{ title: 'About', href: '/about', icon: 'info' }]}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
