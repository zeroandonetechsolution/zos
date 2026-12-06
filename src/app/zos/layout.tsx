import type { Metadata } from 'next';
import { Cormorant_Garamond, IBM_Plex_Mono, Inter, Space_Grotesk } from 'next/font/google';
import '../(frontend)/globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'], weight: ['400','500','600','700'], style: ['normal','italic'], variable: '--font-cormorant', display: 'swap'
});
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--font-space-grotesk', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400','500','600'], variable: '--font-plex-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'ZOS Studio | ZERO & ONE', template: '%s | ZOS Studio' },
  description: 'ZOS Studio — ZERO & ONE Operating Platform.',
  robots: { index: false, follow: false },
};

export default function ZosRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}>
      <body className="min-h-screen bg-midnight text-ivory antialiased">
        {children}
      </body>
    </html>
  );
}
