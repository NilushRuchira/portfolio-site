'use client';

import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { useLessMotion } from '@/lib/motion';
import { useDeviceTheme } from '@/lib/settings';
import { useSystem } from './system';

/** always: a project page, where the desktop is the page. Otherwise it shows at #desktop. */
export function DesktopFrame({ always, children }: { always: boolean; children: ReactNode }) {
  const { desktopFocus, boot } = useSystem();
  const lessMotion = useLessMotion();
  useDeviceTheme();
  return (
    <main
      id="desktop"
      tabIndex={-1}
      inert={boot === 'full'}
      data-always={always || undefined}
      data-soft={desktopFocus !== 'sharp' || undefined}
      data-clearing={desktopFocus === 'clearing' || undefined}
      className="desktop fixed inset-0 z-[2] flex flex-col bg-lime outline-none"
    >
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion={lessMotion ? 'always' : 'never'}>{children}</MotionConfig>
      </LazyMotion>
    </main>
  );
}
