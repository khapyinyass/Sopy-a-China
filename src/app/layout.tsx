// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const manrope = Inter({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'SOPY a CHINA – Source. Verify. Ship. Sourcing from China',
    template: '%s | SOPY a CHINA',
  },
  description:
    'SOPY a CHINA helps international buyers source products from China through verified pricing, supplier verification, factory inspections, cargo tracking, and travel assistance.',
  keywords: [
    'China sourcing',
    'China export',
    'supplier verification China',
    'factory inspection China',
    'cargo tracking China',
    'travel assistance China',
    'Yiwu sourcing',
    'Guangzhou sourcing',
    'verified sourcing',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'SOPY a CHINA',
    title: 'SOPY a CHINA – Source. Verify. Ship. Sourcing from China',
    description:
      'Source products from China with verified pricing, supplier verification, factory inspections, and cargo tracking.',
    images: [
      {
        url: `${process.env.NEXT_PUBLIC_APP_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'SOPY a CHINA',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SOPY a CHINA',
    description: 'Source. Verify. Ship. Sourcing from China',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="font-inter antialiased">{children}</body>
    </html>
  );
}
