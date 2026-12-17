import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixelify',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#15803D',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'LvaraS&D — ERP Sales & Distribution',
  description:
    'Aplikasi web ERP Sales & Distribution (PWA) offline-first dengan analitik distribusi, AI order parser, dan export Excel/PDF berkop surat kustom.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LvaraS&D',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'LvaraS&D — ERP Sales & Distribution',
    description:
      'Aplikasi web ERP Sales & Distribution (PWA) offline-first dengan analitik distribusi, AI order parser, dan export Excel/PDF berkop surat kustom.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvaraS&D — ERP Sales & Distribution',
    description:
      'Aplikasi web ERP Sales & Distribution (PWA) offline-first dengan analitik distribusi, AI order parser, dan export Excel/PDF berkop surat kustom.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${pixelifySans.variable} ${plusJakartaSans.variable}`}>
      <body className="min-h-screen bg-[#F7F9F7] text-[#0F1F15] antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
