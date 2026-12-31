import type { ReactNode } from 'react';
import type { Viewport } from 'next';
import {
  Libre_Baskerville,
  Playfair_Display,
  Special_Elite,
} from 'next/font/google';
import './gazette.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-gazette-display',
  display: 'swap',
});

const libre = Libre_Baskerville({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-gazette-body',
  display: 'swap',
});

const specialElite = Special_Elite({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-gazette-type',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d1411',
};

export default function GazetteLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${libre.variable} ${specialElite.variable}`}
    >
      <body className="gz-body">{children}</body>
    </html>
  );
}
