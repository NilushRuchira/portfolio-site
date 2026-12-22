'use client';

import { useEffect, useRef, useState } from 'react';
import type { BootMode, DesktopFocus } from '@/components/os/system';
import { pillStyles } from '@/components/ui/styles';
import { bootLog } from '@/content/boot';
import { cn } from '@/lib/cn';
import { wantsLessMotion } from '@/lib/motion';
import { rainCode } from './code-rain';

interface BootOverlayProps {
  mode: Exclude<BootMode, 'off'>;
  onDesktopFocus: (focus: DesktopFocus) => void;
  /** Runs when nothing behind the overlay can be seen. */
  onCovered: () => void;
  onDone: () => void;
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => (clearTimeout(timer), resolve()), { once: true });
  });

/** Linux starts, then falling code carries the screen into NilushOS. Skip and Escape go straight to the desktop. */
export function BootOverlay({ mode, onDesktopFocus, onCovered, onDone }: BootOverlayProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [printed, setPrinted] = useState(0);
  const [showLog, setShowLog] = useState(mode === 'full');

  useEffect(() => {
    const skipped = new AbortController();
    let mounted = true;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    const end = () => skipped.abort();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && end();
    const button = skip.current;
    button?.addEventListener('click', end);
    button?.focus({ preventScroll: true });
    window.addEventListener('keydown', onKey);

    const uncover = () => {
      if (!mounted) return;
      if (mode === 'full') {
        onCovered();
        if (window.location.hash !== '#desktop') window.location.hash = '#desktop';
        onDesktopFocus('soft');
        setShowLog(false);
        // Two frames, so the blurred desktop is painted before it starts to clear.
        requestAnimationFrame(() => requestAnimationFrame(() => mounted && onDesktopFocus('clearing')));
      }
    };

    const run = async () => {
      const calm = wantsLessMotion();
      if (mode === 'full') {
        for (let i = 0; i < bootLog.length && mounted && !skipped.signal.aborted; i++) {
          setPrinted(i + 1);
          if (!calm) await wait(i < 5 ? 45 : bootLog[i]?.at === undefined ? 125 : 105, skipped.signal);
        }
        await wait(calm ? 500 : 420, skipped.signal);
      }
      if (!mounted) return;
      if (calm || !canvas.current) uncover();
      else await rainCode(canvas.current, skipped.signal, uncover);
      if (!mounted) return;
      onDone();
      if (mode === 'full') requestAnimationFrame(() => document.getElementById('desktop')?.focus({ preventScroll: true }));
    };
    void run();

    return () => {
      mounted = false;
      skipped.abort();
      button?.removeEventListener('click', end);
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = overflow;
    };
  }, [mode, onCovered, onDesktopFocus, onDone]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [printed]);

  return (
    <>
      {showLog && (
        <div
          ref={log}
          className="fixed inset-0 z-[10000] overflow-hidden bg-black px-6 py-5 font-mono text-[clamp(12px,1.15vw,16px)] leading-normal font-medium wrap-anywhere whitespace-pre-wrap text-[#c9ccd6]"
        >
          <p className="sr-only" role="status">
            Linux is starting. NilushOS opens in a moment.
          </p>
          {bootLog.slice(0, printed).map(({ at, text }) => (
            <div key={text} aria-hidden="true">
              {at === undefined ? (
                <>
                  [<b className="font-bold text-[#3be07a]">{'  OK  '}</b>] {text}
                </>
              ) : (
                `[${at.toFixed(6).padStart(12)}] ${text}`
              )}
            </div>
          ))}
        </div>
      )}
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10001] size-full" />
      <button
        ref={skip}
        type="button"
        className={cn(pillStyles.white, 'fixed! right-6 bottom-6 z-[10002] [--focus:var(--color-lime)]', mode === 'rain' && 'hidden')}
      >
        Skip
      </button>
    </>
  );
}
