import '../(frontend)/globals.css';

export const dynamic = 'force-dynamic';

export default function zosLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#04090f] text-ivory antialiased">
        {children}
      </body>
    </html>
  );
}
