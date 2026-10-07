import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

export const dynamic = 'force-static';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'BrickScout — New LEGO Product Intelligence',
  description: 'Research new and upcoming LEGO sets with verified UK sources, honest Hong Kong data gaps, price evidence and market context.',
  metadataBase: new URL('https://yellow-fox-979107.hostingersite.com/'),
  icons: { icon: '/brickscout-logo.svg' },
  openGraph: {
    title: 'BrickScout — New LEGO Product Intelligence',
    description: 'Research new and upcoming LEGO sets with source confidence and transparent price evidence.',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BrickScout — New LEGO Product Intelligence',
    description: 'Research new and upcoming LEGO sets with source confidence and transparent price evidence.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
