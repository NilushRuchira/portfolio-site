import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { profile } from '@/content/profile';
import { cn } from '@/lib/cn';
import { restoreMotionChoice } from '@/lib/motion-choice';
import { restoreSettings } from '@/lib/settings-choice';
import { siteUrl } from '@/lib/site';
import { archivo, jetbrainsMono } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: `${profile.name}, ${profile.role.toLowerCase()}`, template: `%s | ${profile.name}` },
  description: `${profile.intro} ${profile.tagline}`,
  authors: [{ name: profile.name, url: siteUrl }],
  openGraph: { type: 'website', siteName: profile.name, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#d3f256' };

/** Without scripts, everything the server sent is laid out as one long page. */
const withoutScripts = `
.ride{height:auto!important}
.desktop{display:block!important;position:static!important}
.desktop>div{overflow:visible!important;padding-bottom:40px}
.wallpaper{position:relative!important;height:100vh}
.window{display:flex!important;opacity:1!important;transform:none!important;position:static!important;width:auto!important;height:auto!important;margin:24px 16px}
.dock{display:none!important}
.window header button,.window form{display:none!important}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn(archivo.variable, jetbrainsMono.variable)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreMotionChoice + restoreSettings }} />
        <noscript>
          <style>{withoutScripts}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
