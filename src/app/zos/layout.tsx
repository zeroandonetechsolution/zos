import type { Metadata } from 'next';
import '../(frontend)/globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'ZOS Control Room', template: '%s | ZOS' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function zosLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#04090f] text-ivory antialiased">
        {children}
      </body>
    </html>
  );
}
