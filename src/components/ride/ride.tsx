'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSystem } from '@/components/os/system';
import { LineIcon } from '@/components/ui/icons';
import { pillStyles } from '@/components/ui/styles';
import { profile } from '@/content/profile';
import { parts } from '@/content/ride';
import { cn } from '@/lib/cn';
import { allowMotion, useLessMotion, useSystemWantsLess, wantsLessMotion } from '@/lib/motion';
import { Letters } from './letters';
import { MachineStage } from './machine-stage';
import { RideSignal } from './signal';

/** One stop for each caption, and a last one inside the monitor. */
const lastStop = parts.length + 1;
const isDesktop = () => window.location.hash === '#desktop';

/**
 * The scroll from the hero, through the machine, into its screen.
 * Without the intro, Linux starts as soon as the page loads, and again after each shut down.
 */
export function Ride({ still, intro = true }: { still: ReactNode; intro?: boolean }) {
  const { boot, start } = useSystem();
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLAnchorElement>(null);
  const [signal] = useState(() => new RideSignal());
  const live = useRef(false);
  const [inside, setInside] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);
  const [heroGone, setHeroGone] = useState(false);
  const [caption, setCaption] = useState(-1);
  const [passed, setPassed] = useState(0);
  const [visible, setVisible] = useState(true);
  const systemWantsLess = useSystemWantsLess();
  const lessMotion = useLessMotion();
  const busy = boot !== 'off';

  useEffect(() => {
    const element = root.current;
    if (!element || busy) return;
    let arrival: ReturnType<typeof setTimeout> | undefined;

    const place = () => {
      const distance = element.offsetHeight - window.innerHeight;
      return distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) * lastStop : 0;
    };
    // The camera finishes its flight into the screen before Linux starts.
    const arrive = () => {
      arrival = undefined;
      if (isDesktop() || place() < lastStop - 0.1) return;
      if (live.current && !wantsLessMotion() && signal.shown < lastStop - 0.02) arrival = setTimeout(arrive, 60);
      else start('full');
    };
    const follow = () => {
      if (isDesktop()) return;
      const progress = place();
      const near = Math.round(progress);
      signal.scrolledTo(progress);
      setInside(progress > 0.38);
      setNearEnd(progress > lastStop - 0.6);
      setHeroGone(progress > 0.3);
      setCaption(Math.abs(progress - near) < 0.4 ? near - 1 : -1);
      // The name comes apart with the scroll, and back together again.
      if (progress < 1) heading.current?.style.setProperty('--ride', wantsLessMotion() ? '0' : String(progress));
      setPassed(Math.floor(progress));
      if (bar.current) bar.current.style.transform = `scaleX(${progress / lastStop})`;
      if (progress > 1) void import('@/components/boot/boot-overlay');
      if (progress > lastStop - 0.03) arrival ??= setTimeout(arrive, 60);
    };

    follow();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      clearTimeout(arrival);
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [busy, signal, start]);

  useEffect(() => {
    if (!intro && !isDesktop()) start('full');
  }, [intro, start]);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const onHash = () => {
      if (isDesktop()) return document.getElementById('desktop')?.focus({ preventScroll: true });
      if (!intro) return start('full');
      // Shut down, or the back button: begin again from the top.
      window.scrollTo({ top: 0, behavior: 'instant' });
      signal.restart();
      // The page may already be at the top, where scrolling there tells nobody.
      window.dispatchEvent(new Event('scroll'));
      skip.current?.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [intro, signal, start]);

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const onLive = useCallback((value: boolean) => {
    live.current = value;
  }, []);

  const powerOn = () => {
    if (!root.current) return;
    const step = (root.current.offsetHeight - window.innerHeight) / lastStop;
    window.scrollTo({ top: step, behavior: wantsLessMotion() ? 'instant' : 'smooth' });
  };

  return (
    <main ref={root} inert={busy} data-inside={inside || undefined} className="ride relative h-[850svh]">
      <div className={cn('sticky top-0 h-dvh overflow-clip', inside && '[--focus:var(--color-lime)]')}>
        <div
          className={cn(
            'absolute inset-0 px-[max(5vw,20px)] py-[clamp(20px,3.2vh,36px)] ease-out-expo',
            // Hidden from the eye only: this is the page's main heading.
            '[transition:opacity_.35s,translate_.7s]',
            heroGone && '-translate-y-[60px] opacity-0',
          )}
        >
          <div className="flex items-start justify-between gap-6 compact:gap-3">
            <p className="max-w-[21em] text-role leading-[1.2] font-semibold tracking-[-0.02em]">
              {profile.role}. {profile.tagline}
            </p>
            <a ref={skip} href="#desktop" className={cn(pillStyles.ink, inside && 'invisible')}>
              Skip to desktop
            </a>
          </div>
          <h1
            ref={heading}
            className="mt-[clamp(14px,3vh,34px)] -ml-[.05em] text-[13.2vw] leading-[.95] font-extrabold tracking-[-0.055em] whitespace-nowrap compact:mt-[22px] compact:text-[23vw] compact:leading-[.86] compact:whitespace-normal"
          >
            <Letters text={profile.name} className="fly-letter" />
          </h1>
        </div>

        <MachineStage signal={signal} running={intro && visible && !busy} still={still} onLive={onLive} />

        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--color-ink)_26%,#11163b00_52%)] transition-opacity duration-500 compact:bg-[linear-gradient(0deg,var(--color-ink)_34%,#11163b00_52%)]',
            inside && !nearEnd ? 'opacity-100' : 'opacity-0',
          )}
        />

        {parts.map((part, i) => (
          <section
            key={part.id}
            className={cn(
              'caption absolute top-1/2 left-[max(5vw,20px)] w-[min(32vw,440px)] -translate-y-1/2 text-white compact:top-auto compact:right-5 compact:bottom-[9vh] compact:w-auto compact:translate-y-0',
              caption !== i && 'invisible [transition:visibility_0s_.45s]',
            )}
            // Captions already read leave upwards, those to come wait below. Between two stops, the scroll says which is which.
            data-place={caption === i ? 'here' : i < passed ? 'above' : 'below'}
          >
            <h2 className="text-caption font-extrabold tracking-[-0.05em] compact:text-[clamp(46px,14vw,90px)]">
              <Letters text={part.heading} className="roll-letter" />
            </h2>
            <p className="roll-text mt-5 max-w-[24em] text-[clamp(18px,1.5vw,22px)] leading-[1.45] compact:mt-3 compact:text-lg">{part.body}</p>
          </section>
        ))}

        <button
          type="button"
          onClick={powerOn}
          className={cn(
            'absolute bottom-[clamp(18px,4vh,40px)] left-[max(5vw,20px)] flex min-h-11 items-center gap-2.5 text-lg font-bold [&_svg]:w-[22px] [&_svg]:animate-[nod_1.6s_infinite_ease-in-out]',
            inside && 'invisible opacity-0',
          )}
        >
          Scroll to power on
          <LineIcon name="down" />
        </button>
        {systemWantsLess && !inside && (
          <button
            type="button"
            onClick={() => allowMotion(lessMotion)}
            className={cn(pillStyles.white, 'absolute! right-[max(5vw,20px)] bottom-[clamp(18px,4vh,40px)] compact:right-5 compact:bottom-[calc(clamp(18px,4vh,40px)+56px)] compact:left-5 compact:justify-self-start')}
          >
            {lessMotion ? 'Turn on animations' : 'Turn off animations'}
          </button>
        )}
        <a
          href="#desktop"
          className={cn(pillStyles.lime, 'absolute! top-[clamp(20px,3.2vh,36px)] right-[max(5vw,20px)]', !inside && 'invisible opacity-0')}
        >
          Skip to desktop
        </a>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5">
          <div ref={bar} className={cn('h-full origin-left', inside ? 'bg-lime' : 'bg-cobalt')} style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
      {!intro && (
        <>
          {/* There from the first paint, so the hero never shows before Linux starts. Without scripts there is no Linux to wait for. */}
          <div aria-hidden="true" className="boot-cover fixed inset-0 z-[9999] grid place-items-center bg-[#05071a]">
            <span className="grid size-14 animate-pulse place-items-center rounded-2xl bg-lime text-2xl font-extrabold text-[#11163b] shadow-[0_0_48px_#d3f25666]">
              N
            </span>
          </div>
          <noscript>
            <style>{'.boot-cover{display:none}'}</style>
          </noscript>
        </>
      )}
    </main>
  );
}
