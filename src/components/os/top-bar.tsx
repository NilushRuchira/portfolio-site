'use client';

import { useSyncExternalStore } from 'react';
import { projects } from '@/content/projects';
import { programOf, programs, projectKey } from './programs';
import { useSystem } from './system';

const everyFiveSeconds = (tick: () => void) => {
  const timer = setInterval(tick, 5000);
  return () => clearInterval(timer);
};
const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const item = 'inline-flex min-h-11 items-center px-3 hover:text-lime focus-visible:-outline-offset-4 phone:px-2';

/** On a project page there is no ride above the desktop, so shutting down goes to the home page. */
export function TopBar({ shutDownTo }: { shutDownTo: '#top' | '/' }) {
  const { active, open, start, closeAll } = useSystem();
  const clock = useSyncExternalStore(everyFiveSeconds, time, () => '');
  const project = projects.find((p) => projectKey(p.slug) === active);

  return (
    <header className="flex h-11 flex-none items-center gap-1 bg-ink px-4 text-[15px] font-semibold text-white [--focus:var(--color-lime)] phone:px-1.5">
      <button type="button" onClick={() => open('about')} aria-label="NilushOS, about me" className={`${item} pl-1 text-[17px] font-extrabold tracking-[-0.02em] text-lime`}>
        NilushOS
      </button>
      <span className="flex-1 truncate font-medium phone:invisible">{project?.name ?? (active ? programs[programOf(active)].name : 'Desktop')}</span>
      <button type="button" className={item} onClick={() => start('full')}>
        Restart
      </button>
      <a href={shutDownTo} className={item} onClick={closeAll}>
        Shut down
      </a>
      <time className="pl-2.5 whitespace-nowrap tabular-nums" suppressHydrationWarning>
        {clock}
      </time>
    </header>
  );
}
