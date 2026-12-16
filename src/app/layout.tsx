import type { Metadata, Viewport } from 'next';
import './globals.css';
import './reload.css';
import './hero-scenes.css';
import './search.css';
import { HomeEntryProvider } from '@/components/providers/HomeEntryProvider';
import { BackgroundEffect } from '@/components/ui/BackgroundEffect';
import { websiteJsonLd, personJsonLd } from '@/lib/structured-data';
import { RSS_PATH, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: `HF 的技术博客 — ${SITE_DESCRIPTION}`,
  keywords: ['计算机科学', '工程技术', '技术博客', 'JavaScript'],
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    type: 'website',
    url: SITE_URL,
    locale: 'zh_CN',
  },
  twitter: {
    card: 'summary',
  },
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
  },
  alternates: {
    types: {
      'application/rss+xml': [{ url: absoluteUrl(RSS_PATH), title: `${SITE_NAME} RSS` }],
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preload" href="/fonts/anton.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
      </head>
      <body className="font-body text-white selection:bg-p3cyan selection:text-black">
        <HomeEntryProvider>
          <BackgroundEffect />
          {children}
        </HomeEntryProvider>
      </body>
    </html>
  );
}
