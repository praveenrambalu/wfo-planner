import type { Metadata } from 'next';
import {
  Bodoni_Moda,
  EB_Garamond,
  Hanken_Grotesk,
  Manrope,
  Plus_Jakarta_Sans,
  Rubik,
} from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
});

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-garamond',
});

const bodoniModa = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-bodoni',
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-hanken',
});

const rubik = Rubik({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-rubik',
});

export const metadata: Metadata = {
  title: 'WFO Planner',
  description:
    'Plan your Work From Office (WFO) days, track monthly quotas, and stay safe across 3-month evaluation cycles.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="halloween"
      className={`${plusJakarta.variable} ${manrope.variable} ${ebGaramond.variable} ${bodoniModa.variable} ${hankenGrotesk.variable} ${rubik.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
