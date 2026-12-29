import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const about = 'Shruthi Kandra works with data, machine learning and software in the UK. One long zoom, from Bengaluru to England to a single cell.';

export const metadata: Metadata = {
  metadataBase: new URL('https://shruthikandra.github.io'),
  title: 'Shruthi Kandra, data, machine learning and software',
  description: about,
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    url: '/',
    title: 'Shruthi Kandra',
    description: about,
    images: [
      {
        url: '/share.jpg',
        width: 1200,
        height: 630,
        alt: 'The Earth from space, half in daylight, with the lights of India glowing on the night side.',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#070a1c' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preload" href="/fonts/outfit.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <noscript>
          <style>{'.trip{height:auto}.stage{position:relative;height:100vh}.map,.scale{display:none}'}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
