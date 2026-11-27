import { assetVersion } from './catalogue-config';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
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
  icons: {
    icon: [
      { url: '/favicon.ico' + assetVersion, sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/zoebrick-icon-192.png' + assetVersion, sizes: '192x192', type: 'image/png' },
      { url: '/zoebrick-icon-512.png' + assetVersion, sizes: '512x512', type: 'image/png' },
      { url: '/zoebrick-icon-32.png' + assetVersion, sizes: '32x32', type: 'image/png' },
    ],
    apple: { url: '/apple-touch-icon.png' + assetVersion, sizes: '180x180', type: 'image/png' },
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
