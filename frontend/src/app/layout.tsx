import type { Metadata, Viewport } from 'next';
import { Cinzel, Inter, Fira_Code } from 'next/font/google';
import { Providers } from '@/components/layout/Providers';
import '@/styles/globals.css';

// ─── Fonts ────────────────────────────────────────────────────────────────────

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
  weight: ['400', '500', '600', '700', '900'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-fira-code',
  display: 'swap',
  weight: ['400', '500'],
});

// ─── Metadata ─────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  metadataBase: new URL('https://christianmovies.com'),
  title: {
    default: 'ChristianMovies — Stream Faith. Live Truth.',
    template: '%s | ChristianMovies',
  },
  description:
    'Stream thousands of Christian movies, gospel dramas, church documentaries, Bible animations, and African faith films. High-quality Christian entertainment for families, churches, and believers worldwide.',
  keywords: [
    'Christian movies',
    'gospel films',
    'faith streaming',
    'Bible movies',
    'African Christian cinema',
    'Mount Zion films',
    'Christian drama',
    'church documentaries',
    'family Christian content',
    'streaming platform',
  ],
  authors: [{ name: 'ChristianMovies', url: 'https://christianmovies.com' }],
  creator: 'ChristianMovies',
  publisher: 'ChristianMovies Ltd.',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://christianmovies.com',
    siteName: 'ChristianMovies',
    title: 'ChristianMovies — Stream Faith. Live Truth.',
    description: 'The premier Christian streaming platform for African and global faith content.',
    images: [
      {
        url: 'https://christianmovies.com/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'ChristianMovies — Stream Faith. Live Truth.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@ChristianMovies',
    creator: '@ChristianMovies',
    title: 'ChristianMovies — Stream Faith. Live Truth.',
    description: 'The premier Christian streaming platform for African and global faith content.',
    images: ['https://christianmovies.com/twitter-card.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
    shortcut: '/favicon-32x32.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#080808',
  colorScheme: 'dark',
};

// ─── Root Layout ──────────────────────────────────────────────────────────────

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${inter.variable} ${firaCode.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
