'use client';

import * as m from 'motion/react-m';
import { useEffect, useId, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { LineIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { isPhone, programOf, programs, type WindowKey } from './programs';
import { useSystem } from './system';

const variants = {
  open: { display: 'flex', opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const } },
  closed: { opacity: 0, y: 18, scale: 0.97, transition: { duration: 0.14 }, transitionEnd: { display: 'none' } },
};

const control = 'grid size-11 flex-none place-items-center hover:bg-cobalt hover:text-white focus-visible:-outline-offset-4';

interface WindowProps {
  id: WindowKey;
  title: string;
  /** Mostly text: the content can take focus itself, so that the arrow keys scroll it. */
  isReading?: boolean;
  children: ReactNode;
}

export function Window({ id, title, isReading, children }: WindowProps) {
  const { windows, active, close, minimize, maximize, raise } = useSystem();
  const element = useRef<HTMLElement>(null);
  const titleId = useId();
  const program = programs[programOf(id)];
  const state = windows.find((w) => w.key === id);
  const visible = Boolean(state && !state.minimized);
  const asked = state?.asked ?? 0;

  useEffect(() => {
    const box = element.current;
    if (!asked || !visible || !box) return;
    // The opening animation shows the window a moment later, and what is not shown cannot take focus.
    box.style.display = 'flex';
    const inside = isPhone() ? null : box.querySelector<HTMLElement>('[data-autofocus]');
    (inside ?? box).focus({ preventScroll: true });
  }, [asked, visible]);

  const leave = (action: (key: WindowKey) => void) => {
    action(id);
    document.getElementById(`dock-${programOf(id)}`)?.focus();
  };

  /** Follows the pointer by writing to the element directly, so moving a window never re-renders what is in it. */
  const follow = (event: PointerEvent<HTMLElement>, kind: 'move' | 'resize') => {
    const box = element.current;
    const desk = box?.parentElement;
    if (!box || !desk || state?.maximized || isPhone() || (event.target as Element).closest('button')) return;
    const handle = event.currentTarget;
    const from = { x: event.clientX, y: event.clientY, left: box.offsetLeft, top: box.offsetTop, width: box.offsetWidth, height: box.offsetHeight };
    handle.setPointerCapture(event.pointerId);

    const onMove = (e: globalThis.PointerEvent) => {
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (kind === 'move') {
        box.style.left = `${Math.min(desk.clientWidth - 80, Math.max(80 - from.width, from.left + dx))}px`;
        box.style.top = `${Math.min(desk.clientHeight - 60, Math.max(0, from.top + dy))}px`;
      } else {
        box.style.width = `${Math.max(320, from.width + dx)}px`;
        box.style.height = `${Math.max(240, from.height + dy)}px`;
      }
    };
    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onEnd);
      handle.removeEventListener('pointercancel', onEnd);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onEnd);
    handle.addEventListener('pointercancel', onEnd);
  };

  const isActive = active === id;

  return (
    <m.section
      ref={element}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      inert={!visible}
      data-active={isActive}
      data-maximized={Boolean(state?.maximized)}
      variants={variants}
      initial="closed"
      animate={visible ? 'open' : 'closed'}
      exit="closed"
      onPointerDown={() => raise(id)}
      onFocus={() => raise(id)}
      className={cn('window group flex-col overflow-hidden rounded-window shadow-window outline-none data-[maximized=true]:rounded-none phone:rounded-none phone:shadow-none', program.dark ? 'bg-deep' : 'bg-white')}
      style={{ '--w': `${program.width}px`, '--h': `${program.height}px`, '--slot': state?.slot ?? 0, zIndex: state?.z ?? 0 } as CSSProperties}
    >
      <header
        onPointerDown={(event) => follow(event, 'move')}
        className={cn(
          'flex h-11 flex-none cursor-grab touch-none items-center pl-4 select-none active:cursor-grabbing phone:cursor-default',
          isActive ? 'bg-ink text-white [--focus:var(--color-lime)]' : 'bg-mist',
        )}
      >
        <strong id={titleId} className="flex-1 truncate text-[15px]">
          {title}
        </strong>
        <button type="button" className={control} aria-label={`Minimize ${title}`} title="Minimize" onClick={() => leave(minimize)}>
          <LineIcon name="minimize" className="w-[15px]" />
        </button>
        <button
          type="button"
          className={cn(control, 'phone:hidden')}
          aria-label={`${state?.maximized ? 'Restore' : 'Maximize'} ${title}`}
          title={state?.maximized ? 'Restore' : 'Maximize'}
          onClick={() => maximize(id)}
        >
          <LineIcon name="maximize" className="w-[15px]" />
        </button>
        <button type="button" className={cn(control, 'hover:bg-coral hover:text-ink')} aria-label={`Close ${title}`} title="Close" onClick={() => leave(close)}>
          <LineIcon name="close" className="w-[15px]" />
        </button>
      </header>
      <div
        className="@container min-h-0 flex-1 overflow-auto overscroll-contain focus-visible:-outline-offset-4"
        {...(isReading && { tabIndex: 0, role: 'region', 'aria-labelledby': titleId })}
      >
        {children}
      </div>
      <span aria-hidden="true" onPointerDown={(event) => follow(event, 'resize')} className="absolute right-0 bottom-0 size-5 cursor-nwse-resize touch-none phone:hidden" />
    </m.section>
  );
}
