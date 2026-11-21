import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { siteUrl } from '@/lib/site-metadata';
import { ScrollMotion } from '@/components/scroll-motion';
import { AnalyticsConsent } from '@/components/analytics-consent';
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
  metadataBase: siteUrl,
  icons: {
    icon: [
      { url: '/favicon.ico?v=20261121b', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/zoebrick-icon-192.png?v=20261121b', sizes: '192x192', type: 'image/png' },
      { url: '/zoebrick-icon-512.png?v=20261121b', sizes: '512x512', type: 'image/png' },
      { url: '/zoebrick-icon-32.png?v=20261121b', sizes: '32x32', type: 'image/png' },
    ],
    apple: { url: '/apple-touch-icon.png?v=20261121b', sizes: '180x180', type: 'image/png' },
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
        <AnalyticsConsent />
        {children}
        <ScrollMotion />
      </body>
    </html>
  );
}
