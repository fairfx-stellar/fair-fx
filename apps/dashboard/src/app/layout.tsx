import type { Metadata, Viewport } from 'next';
import { Roboto, Roboto_Mono, Tilt_Neon } from 'next/font/google';
import type { ReactNode } from 'react';
import '../anthing/components/theme/theme.css';
import './app.css';

const roboto = Roboto({ subsets: ['latin'], variable: '--font-roboto' });
const mono = Roboto_Mono({ subsets: ['latin'], variable: '--font-roboto-mono', preload: false });
const tilt = Tilt_Neon({ subsets: ['latin'], variable: '--font-tilt' });

export const metadata: Metadata = {
  title: 'FairFX: is this rate fair?',
  description: 'What each Stellar venue pays for a stablecoin swap, against the FX rate, measured every 5 minutes.',
};

export const viewport: Viewport = { themeColor: '#0b0a10', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-look="fairfx" className={`${roboto.variable} ${mono.variable} ${tilt.variable}`}>
      <body className="m-0 bg-bg font-sans text-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
