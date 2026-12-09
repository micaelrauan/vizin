import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'VIZIN — Seu condomínio conectado',
    short_name: 'VIZIN',
    description:
      'Seu condomínio. Sua comunidade. Tudo conectado. Comunicação clara entre moradores, síndico e portaria.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#174D3A',
    theme_color: '#174D3A',
    lang: 'pt-BR',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
