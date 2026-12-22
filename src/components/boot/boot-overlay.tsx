'use client';

import { useEffect, useRef, useState } from 'react';
import type { BootMode, DesktopFocus } from '@/components/os/system';
import { pillStyles } from '@/components/ui/styles';
import { bootLog } from '@/content/boot';
import { cn } from '@/lib/cn';
import { wantsLessMotion } from '@/lib/motion';
import { rainCode } from './code-rain';
import { canGoFullScreen, pressToGoFullScreen } from './full-screen';
import { longestWait, whenSiteReady } from './site-ready';

interface BootOverlayProps {
  mode: Exclude<BootMode, 'off'>;
  onDesktopFocus: (focus: DesktopFocus) => void;
  /** Runs when nothing behind the overlay can be seen. */
  onCovered: () => void;
  onDone: () => void;
}

/** systemd's sign that it is still waiting: three stars that sweep from side to side. */
const sweep = ['*     ', '**    ', '***   ', ' ***  ', '  *** ', '   ***', '    **', '     *', '    **', '   ***', '  *** ', ' ***  ', '***   ', '**    '];
/** The log fills the bar to here; the rest is the page itself loading. */
const logShare = 90;

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => (clearTimeout(timer), resolve()), { once: true });
  });

/**
 * Linux starts, then falling code carries the screen into NilushOS. If the page is still loading when the log ends, Linux
 * waits for it, so the desktop appears whole. Then a key or a tap starts NilushOS full screen, where the browser can.
 * Skip and Escape go straight to the desktop.
 */
export function BootOverlay({ mode, onDesktopFocus, onCovered, onDone }: BootOverlayProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [printed, setPrinted] = useState(0);
  const [showLog, setShowLog] = useState(mode === 'full');
  const [logDone, setLogDone] = useState(false);
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  const [asking, setAsking] = useState(false);
  const waiting = logDone && !ready;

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
        const siteReady = whenSiteReady(skipped.signal).then(() => mounted && setReady(true));
        for (let i = 0; i < bootLog.length && mounted && !skipped.signal.aborted; i++) {
          setPrinted(i + 1);
          if (!calm) await wait(i < 5 ? 45 : bootLog[i]?.at === undefined ? 125 : 105, skipped.signal);
        }
        if (mounted) setLogDone(true);
        await siteReady;
        if (mounted && canGoFullScreen() && !skipped.signal.aborted) {
          setAsking(true);
          skip.current?.blur();
          await pressToGoFullScreen(skipped.signal, skip.current);
          if (mounted) setAsking(false);
          await wait(calm ? 200 : 260, skipped.signal);
        } else await wait(calm ? 500 : 420, skipped.signal);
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
    if (!waiting) return;
    const calm = wantsLessMotion();
    const timer = setInterval(() => setTick((t) => t + (calm ? 7 : 1)), calm ? 1000 : 1000 / 7);
    return () => clearInterval(timer);
  }, [waiting]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [printed, logDone, ready, asking]);

  const progress = Math.round((printed / bootLog.length) * logShare) + (logDone && ready ? 100 - logShare : 0);
  const current = bootLog[printed - 1];
  const dim = 'text-[#6b7099]';
  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const caret = <span className="ml-1 inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] animate-[boot-caret_1s_steps(1)_infinite] bg-lime" />;

  return (
    <>
      {showLog && (
        <div className="fixed inset-0 z-[10000] flex flex-col overflow-hidden bg-[#05071a] font-mono text-[clamp(12px,1.05vw,15px)] leading-[1.7] font-medium text-[#d7dae8] [font-variant-ligatures:none]">
          <p className="sr-only" role="status">
            {asking
              ? `NilushOS is ready. ${touch ? 'Tap anywhere' : 'Press any key'} to start it in full screen, or choose Skip.`
              : 'Linux is starting. NilushOS opens in a moment.'}
          </p>
          {/* A soft glow from the screen's edges, and faint scan lines like an old monitor. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_15%_0%,#2f3ce033,transparent_60%),radial-gradient(90%_60%_at_100%_100%,#d3f2561a,transparent_55%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,#ffffff06_0_1px,transparent_1px_3px)]"
          />

          <header aria-hidden="true" className="relative flex items-center justify-between gap-4 px-[clamp(18px,3vw,40px)] pt-[clamp(16px,3vh,28px)]">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-lg bg-lime font-sans text-base font-extrabold text-[#11163b] shadow-[0_0_24px_#d3f25655]">
                N
              </span>
              <span className="font-sans text-lg font-bold tracking-[-0.02em] text-white">NilushOS</span>
            </div>
            <span className="text-[#6b7099] phone:hidden">tty1 · linux 6.12.0-nilush · x86_64</span>
          </header>

          <div
            ref={log}
            aria-hidden="true"
            className="relative min-h-0 flex-1 overflow-hidden px-[clamp(18px,3vw,40px)] py-4 wrap-anywhere whitespace-pre-wrap [mask-image:linear-gradient(to_bottom,transparent,#000_22%)]"
          >
            <div className="flex min-h-full flex-col justify-end">
              {bootLog.slice(0, printed).map(({ at, text }, i) => (
                <div key={text} className="animate-[boot-line_.28s_ease-out]">
                  {at === undefined ? (
                    <>
                      <span className="text-[#6b7099]">[</span>
                      <b className="font-bold text-[#3be07a] [text-shadow:0_0_10px_#3be07a88]">{'  OK  '}</b>
                      <span className="text-[#6b7099]">]</span> {text}
                    </>
                  ) : (
                    <>
                      <span className="text-[#6b7099]">[{at.toFixed(6).padStart(12)}]</span> {text}
                    </>
                  )}
                  {i === printed - 1 && !logDone && caret}
                </div>
              ))}
              {waiting && (
                <div key="waiting">
                  <span className={dim}>[</span>
                  <b className="font-bold text-[#ffd27a] [text-shadow:0_0_10px_#ffd27a88]">{sweep[tick % sweep.length]}</b>
                  <span className={dim}>]</span> A start job is running for nilushos-desktop.service{' '}
                  <span className={dim}>({Math.floor(tick / 7)}s / {longestWait / 1000}s)</span>
                  {caret}
                </div>
              )}
              {logDone && ready && (
                <div key="ready" className="animate-[boot-line_.28s_ease-out]">
                  <span className={dim}>[</span>
                  <b className="font-bold text-[#3be07a] [text-shadow:0_0_10px_#3be07a88]">{'  OK  '}</b>
                  <span className={dim}>]</span> Started nilushos-desktop.service.
                  {!asking && caret}
                </div>
              )}
              {asking && (
                <div key="asking" className="mt-[1.7em] animate-[boot-line_.28s_ease-out] font-bold text-lime [text-shadow:0_0_14px_#d3f25688]">
                  {touch ? 'Tap anywhere' : 'Press any key'} to start NilushOS in full screen
                  {caret}
                </div>
              )}
            </div>
          </div>

          <footer aria-hidden="true" className="relative px-[clamp(18px,3vw,40px)] pt-2 pb-[clamp(20px,4vh,36px)] pr-[max(clamp(18px,3vw,40px),120px)]">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <span className="truncate text-[#a3a8cb]">
                {logDone ? (asking ? 'Ready' : ready ? 'Opening NilushOS' : 'Loading the desktop') : current?.at === undefined ? 'Starting services' : 'Loading the kernel'}
                {!asking && <span className="text-[#6b7099]"> …</span>}
              </span>
              <span className="font-bold text-lime tabular-nums">{progress}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#ffffff14]">
              <div
                className={cn(
                  'h-full rounded-full bg-[linear-gradient(90deg,#2f3ce0,#19e36b,#d3f256)] shadow-[0_0_16px_#d3f25688] transition-[width] duration-300 ease-out',
                  waiting && 'animate-pulse',
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </footer>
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
