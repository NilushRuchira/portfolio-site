import type { Metadata } from 'next';
import { pillStyles } from '@/components/ui/styles';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="grid min-h-svh content-center justify-items-start gap-6 px-[max(5vw,20px)]">
      <h1 className="text-caption font-extrabold tracking-[-0.05em]">No such file or page.</h1>
      {/* CSS :target only follows real navigations, which next/link does not make. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/#desktop" className={pillStyles.ink}>
        Go to the desktop
      </a>
    </main>
  );
}
