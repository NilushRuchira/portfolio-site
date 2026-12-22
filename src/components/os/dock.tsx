'use client';

import { programIcons } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { useStrings } from '@/lib/i18n';
import { dockPrograms, programOf, programs, type DockProgram } from './programs';
import { useSystem } from './system';

export function Dock() {
  const { windows, active, open, minimize } = useSystem();
  const t = useStrings();

  const press = (id: DockProgram) => {
    const top = windows.filter((w) => programOf(w.key) === id).sort((a, b) => b.z - a.z)[0];
    if (top && top.key === active) minimize(top.key);
    else open(top?.key ?? id);
  };

  return (
    <nav
      aria-label={t.programsLabel}
      className="dock absolute bottom-3 left-1/2 z-[9999] flex -translate-x-1/2 gap-0.5 rounded-dock bg-ink px-2.5 pt-2 pb-1.5 text-white [--focus:var(--color-lime)] phone:inset-x-2 phone:bottom-2 phone:grid phone:translate-x-0 phone:grid-cols-8 phone:gap-0 phone:px-1 phone:pb-1"
    >
      {dockPrograms.map((id) => {
        const isOpen = windows.some((w) => programOf(w.key) === id);
        const isActive = active !== null && programOf(active) === id;
        return (
          <button
            key={id}
            id={`dock-${id}`}
            type="button"
            onClick={() => press(id)}
            aria-expanded={isOpen}
            className={cn(
              'group relative grid w-[82px] justify-items-center gap-[5px] rounded-window px-0.5 pt-1 pb-2 text-[13px] font-medium focus-visible:outline-offset-0 max-[1000px]:w-[68px] phone:w-auto',
              isOpen && "after:absolute after:bottom-px after:h-1 after:rounded-sm after:content-['']",
              isOpen && (isActive ? 'after:w-5 after:bg-lime' : 'after:w-1.5 after:bg-dim'),
            )}
          >
            <span
              style={{ background: programs[id].tile }}
              className="grid size-11 place-items-center rounded-xl shadow-[inset_0_0_0_1.5px_#ffffff30] transition-transform duration-[350ms] ease-out-expo group-hover:-translate-y-1.5 group-active:scale-[.94] [&_svg]:w-[26px]"
            >
              {programIcons[id]}
            </span>
            <span className="phone:sr-only">{t.programs[id]}</span>
          </button>
        );
      })}
    </nav>
  );
}
