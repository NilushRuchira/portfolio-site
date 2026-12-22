'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { programIcons } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { useStrings } from '@/lib/i18n';
import { dockPrograms, programOf, programs, type DockProgram } from './programs';
import { useSystem } from './system';

/** A phone has room for five: these four, and More for the rest. */
const phonePrograms: readonly DockProgram[] = ['projects', 'about', 'experience', 'contact'];
const morePrograms = dockPrograms.filter((id) => !phonePrograms.includes(id));

const itemStyle =
  'group relative grid w-[82px] justify-items-center gap-[5px] rounded-window px-0.5 pt-1 pb-2 text-[13px] font-medium focus-visible:outline-offset-0 max-[1000px]:w-[68px] phone:w-auto phone:text-[11px]';
const tileStyle =
  'grid size-11 place-items-center rounded-xl shadow-[inset_0_0_0_1.5px_#ffffff30] transition-transform duration-[350ms] ease-out-expo group-hover:-translate-y-1.5 group-active:scale-[.94] [&_svg]:w-[26px]';
const labelStyle = 'max-w-full truncate';

/** The small bar under a program that has a window open; longer for the one in front. */
const openMark = (isOpen: boolean, isActive: boolean) =>
  cn(isOpen && "after:absolute after:bottom-px after:h-1 after:rounded-sm after:content-['']", isOpen && (isActive ? 'after:w-5 after:bg-lime' : 'after:w-1.5 after:bg-dim'));

export function Dock() {
  const { windows, active, open, minimize } = useSystem();
  const t = useStrings();
  const [moreOpen, setMoreOpen] = useState(false);
  const dock = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const isOpen = (id: DockProgram) => windows.some((w) => programOf(w.key) === id);
  const isActive = (id: DockProgram) => active !== null && programOf(active) === id;

  const press = (id: DockProgram) => {
    setMoreOpen(false);
    const top = windows.filter((w) => programOf(w.key) === id).sort((a, b) => b.z - a.z)[0];
    if (top && top.key === active) minimize(top.key);
    else open(top?.key ?? id);
  };

  // The menu closes on a tap anywhere else, and on Escape, which hands focus back to More.
  useEffect(() => {
    if (!moreOpen) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!dock.current?.contains(target) && !menu.current?.contains(target)) setMoreOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMoreOpen(false);
      moreButton.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  const moreHasOpen = morePrograms.some(isOpen);
  const moreHasActive = morePrograms.some(isActive);

  return (
    <>
      <nav
        ref={dock}
        aria-label={t.programsLabel}
        className="dock absolute bottom-3 left-1/2 z-[9999] flex -translate-x-1/2 gap-0.5 rounded-dock bg-ink px-2.5 pt-2 pb-1.5 text-white [--focus:var(--color-lime)] phone:inset-x-2 phone:bottom-2 phone:grid phone:translate-x-0 phone:grid-cols-5 phone:gap-0 phone:px-1 phone:pb-1"
      >
        {dockPrograms.map((id) => (
          <button
            key={id}
            id={`dock-${id}`}
            type="button"
            onClick={() => press(id)}
            aria-expanded={isOpen(id)}
            className={cn(itemStyle, openMark(isOpen(id), isActive(id)), morePrograms.includes(id) && 'phone:hidden')}
          >
            <span style={{ background: programs[id].tile }} className={tileStyle}>
              {programIcons[id]}
            </span>
            <span className={labelStyle}>{t.programs[id]}</span>
          </button>
        ))}
        <button
          ref={moreButton}
          id="dock-more"
          type="button"
          onClick={() => setMoreOpen((was) => !was)}
          aria-expanded={moreOpen}
          aria-controls={menuId}
          className={cn(itemStyle, 'hidden phone:grid', openMark(moreHasOpen, moreHasActive))}
        >
          <span style={{ background: 'var(--color-soft)' }} className={tileStyle}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="5" cy="12" r="2.4" fill="#fff" />
              <circle cx="12" cy="12" r="2.4" fill="#fff" />
              <circle cx="19" cy="12" r="2.4" fill="#fff" />
            </svg>
          </span>
          <span className={labelStyle}>{t.more}</span>
        </button>
      </nav>
      {moreOpen && (
        <div
          ref={menu}
          id={menuId}
          role="group"
          aria-label={t.more}
          className="dock absolute inset-x-2 bottom-[106px] z-[9999] hidden grid-cols-4 gap-y-1 rounded-dock bg-ink p-1.5 text-white [--focus:var(--color-lime)] phone:grid"
        >
          {morePrograms.map((id) => (
            <button key={id} type="button" onClick={() => press(id)} className={cn(itemStyle, openMark(isOpen(id), isActive(id)))}>
              <span style={{ background: programs[id].tile }} className={tileStyle}>
                {programIcons[id]}
              </span>
              <span className={labelStyle}>{t.programs[id]}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
