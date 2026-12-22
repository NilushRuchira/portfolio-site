'use client';

import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import type { RideSignal } from './signal';
import type { Fonts } from './machine/textures';
import { cn } from '@/lib/cn';

const Machine = lazy(() => import('./machine/machine'));

/** If the machine cannot run, the still picture simply stays. */
class KeepStill extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onFail();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Labels are drawn once, so the typefaces must be here first. Gives up waiting after 2.5 seconds. */
async function loadFonts(): Promise<Fonts> {
  const css = getComputedStyle(document.documentElement);
  const fonts = { sans: `${css.getPropertyValue('--font-archivo')}, Arial, sans-serif`, mono: `${css.getPropertyValue('--font-jetbrains')}, monospace` };
  await Promise.race([
    Promise.allSettled([document.fonts.load(`800 40px ${fonts.sans}`), document.fonts.load(`500 20px ${fonts.mono}`)]),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);
  return fonts;
}

const hasWebGL = () => {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return Boolean(context);
};

/**
 * Shows the still picture straight away and swaps in the 3D machine when it is ready.
 * With a mouse it loads once the page is idle. On touch screens it waits for the first touch or scroll,
 * so a phone that never goes further does not pay for it.
 */
export function MachineStage({ signal, running, still, onLive }: { signal: RideSignal; running: boolean; still: ReactNode; onLive: (live: boolean) => void }) {
  const [fonts, setFonts] = useState<Fonts | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      stopWaiting();
      if (!hasWebGL()) return;
      void import('./machine/machine');
      void loadFonts().then((loaded) => !cancelled && setFonts(loaded));
    };

    const signs = ['scroll', 'pointerdown', 'touchstart', 'keydown', 'wheel'] as const;
    signs.forEach((sign) => window.addEventListener(sign, start, { passive: true }));
    let timer: ReturnType<typeof setTimeout> | undefined;
    const whenLoaded = () => {
      timer = setTimeout(start, 300);
    };
    if (window.matchMedia('(min-width: 720px) and (pointer: fine)').matches) {
      if (document.readyState === 'complete') whenLoaded();
      else window.addEventListener('load', whenLoaded, { once: true });
    }
    const stopWaiting = () => {
      clearTimeout(timer);
      window.removeEventListener('load', whenLoaded);
      signs.forEach((sign) => window.removeEventListener(sign, start));
    };
    return () => {
      cancelled = true;
      stopWaiting();
    };
  }, []);

  const onReady = useCallback(() => {
    setLive(true);
    onLive(true);
  }, [onLive]);
  const onFail = useCallback(() => {
    setLive(false);
    onLive(false);
  }, [onLive]);

  return (
    <>
      <div className={cn('transition-opacity duration-500', live && 'opacity-0')}>{still}</div>
      <div className={cn('pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500', live && 'opacity-100')}>
        {fonts && (
          <KeepStill onFail={onFail}>
            <Suspense>
              <Machine signal={signal} fonts={fonts} running={running} onReady={onReady} />
            </Suspense>
          </KeepStill>
        )}
      </div>
    </>
  );
}
