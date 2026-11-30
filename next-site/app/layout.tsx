import type { Metadata, Viewport } from 'next';
import { Archivo, Fraunces } from 'next/font/google';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-fraunces', display: 'swap' });

const description =
  'Re-elect Rt. Hon. Benjamin Okezie Kalu, Deputy Speaker, for Bende Federal Constituency. 214+ projects across all 13 wards: roads, bridges, classrooms, solar power, water and health. Bende Continuity 2027.';

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: 'Benjamin Kalu for House of Representatives · Bende Continuity 2027',
  description,
  openGraph: {
    type: 'website',
    title: 'Bende Continuity 2027 · Re-elect Benjamin Kalu',
    description: '214+ projects across all 13 wards of Bende. Let us finish what we started. Maka Odinma Bende.',
    images: ['/assets/posters/bende-continuity-2027-1.jpg']
  },
  twitter: { card: 'summary_large_image' }
};

export const viewport: Viewport = { themeColor: '#8E1A22', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Runs before first paint: marks JS as available, so the entrance animations can hide content until it scrolls in.
const bootScript = `document.documentElement.classList.replace('no-js','js');`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`no-js ${archivo.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
