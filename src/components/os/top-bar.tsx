'use client';

import { projects } from '@/content/projects';
import { useStrings } from '@/lib/i18n';
import { useClock, useSettings, zoneLabel } from '@/lib/settings';
import { programOf, projectKey } from './programs';
import { useSystem } from './system';

const item = 'inline-flex min-h-11 items-center px-3 whitespace-nowrap hover:text-lime focus-visible:-outline-offset-4 phone:px-1.5';
const menuItem = `${item} phone:text-[13px]`;

/** On a project page there is no ride above the desktop, so shutting down goes to the home page. */
export function TopBar({ shutDownTo }: { shutDownTo: '#top' | '/' }) {
  const { active, open, start, closeAll } = useSystem();
  const t = useStrings();
  const clock = useClock(false);
  // On a phone there is no room for the zone's name.
  const zone = zoneLabel(useSettings());
  const project = projects.find((p) => projectKey(p.slug) === active);

  return (
    <header className="topbar flex h-11 flex-none items-center gap-1 bg-ink px-4 text-[15px] font-semibold text-white [--focus:var(--color-lime)] phone:px-1.5">
      <button type="button" onClick={() => open('about')} aria-label={t.aboutLabel} className={`${item} pl-1 text-[17px] font-extrabold tracking-[-0.02em] text-lime`}>
        NilushOS
      </button>
      <span className="flex-1 truncate font-medium phone:invisible">{project?.name ?? (active ? t.programs[programOf(active)] : t.desktop)}</span>
      <button type="button" className={menuItem} onClick={() => start('full')}>
        {t.restart}
      </button>
      <a href={shutDownTo} className={menuItem} onClick={closeAll}>
        {t.shutDown}
      </a>
      <time className="pl-2.5 whitespace-nowrap tabular-nums" suppressHydrationWarning>
        {clock}
        {zone && <span className="phone:hidden"> {zone}</span>}
      </time>
    </header>
  );
}
