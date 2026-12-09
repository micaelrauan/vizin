import type { Metadata, Viewport } from 'next';
import { PWARegisterAndStatus } from '@/components/PWARegisterAndStatus';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#174D3A',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'VIZIN — Seu condomínio conectado',
  description:
    'Seu condomínio. Sua comunidade. Tudo conectado. Comunicação clara entre moradores, síndico e portaria.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'VIZIN',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'VIZIN — Seu condomínio conectado',
    description:
      'Seu condomínio. Sua comunidade. Tudo conectado. Comunicação clara entre moradores, síndico e portaria.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VIZIN — Seu condomínio conectado',
    description:
      'Seu condomínio. Sua comunidade. Tudo conectado. Comunicação clara entre moradores, síndico e portaria.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="antialiased">
      <body
        suppressHydrationWarning
        className="bg-[#F7F9F7] text-[#202923] antialiased selection:bg-[#E8F3EC] selection:text-[#174D3A]"
      >
        {children}
        <PWARegisterAndStatus />
      </body>
    </html>
  );
}
