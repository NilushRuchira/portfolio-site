'use client';

import * as m from 'motion/react-m';
import { useEffect, useId, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { LineIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { useStrings } from '@/lib/i18n';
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

export function Window({ id, title: givenTitle, isReading, children }: WindowProps) {
  const { windows, active, close, minimize, maximize, raise } = useSystem();
  const element = useRef<HTMLElement>(null);
  const titleId = useId();
  const program = programs[programOf(id)];
  const t = useStrings();
  // A program's name follows the chosen language; a project keeps its own name.
  const title = id.startsWith('project:') ? givenTitle : t.programs[programOf(id)];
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
    // On a phone some programs sit behind More, so focus goes there instead.
    const button = document.getElementById(`dock-${programOf(id)}`);
    (button?.offsetParent ? button : document.getElementById('dock-more'))?.focus();
  };

  /**
   * Follows the pointer by writing to the element directly, so moving a window never re-renders what is in it.
   * Dragging a maximized window by its title bar restores it first, keeping the bar under the pointer.
   */
  const follow = (event: PointerEvent<HTMLElement>, kind: 'move' | 'resize') => {
    const box = element.current;
    const desk = box?.parentElement;
    if (!box || !desk || isPhone() || (event.target as Element).closest('button')) return;
    if (state?.maximized && kind === 'resize') return;
    const handle = event.currentTarget;
    const from = { x: event.clientX, y: event.clientY, left: box.offsetLeft, top: box.offsetTop, width: box.offsetWidth, height: box.offsetHeight };
    let restoring = Boolean(state?.maximized);
    handle.setPointerCapture(event.pointerId);

    const onMove = (e: globalThis.PointerEvent) => {
      if (restoring) {
        // A click is not a drag: wait until the pointer has really moved.
        if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 5) return;
        restoring = false;
        const full = box.getBoundingClientRect();
        const share = (from.x - full.left) / full.width;
        const grabY = from.y - full.top;
        // Restore at once, not on the next render, so the restored size can be measured now.
        box.dataset.maximized = 'false';
        maximize(id);
        const deskBox = desk.getBoundingClientRect();
        from.width = box.offsetWidth;
        from.height = box.offsetHeight;
        from.left = from.x - deskBox.left - from.width * share;
        from.top = from.y - deskBox.top - grabY;
      }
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
      data-dark={program.dark || undefined}
      variants={variants}
      initial="closed"
      animate={visible ? 'open' : 'closed'}
      exit="closed"
      onPointerDown={() => raise(id)}
      onFocus={() => raise(id)}
      className={cn('window group flex-col overflow-clip rounded-window shadow-window outline-none data-[maximized=true]:rounded-none phone:rounded-none phone:shadow-none', program.dark ? 'bg-deep' : 'bg-white')}
      style={{ '--w': `${program.width}px`, '--h': `${program.height}px`, '--slot': state?.slot ?? 0, zIndex: state?.z ?? 0 } as CSSProperties}
    >
      <header
        onPointerDown={(event) => follow(event, 'move')}
        onDoubleClick={(event) => {
          if (!isPhone() && !(event.target as Element).closest('button')) maximize(id);
        }}
        className={cn(
          'flex h-11 flex-none cursor-grab touch-none items-center pl-4 select-none active:cursor-grabbing phone:cursor-default',
          isActive ? 'bg-ink text-white [--focus:var(--color-lime)]' : 'bg-mist',
        )}
      >
        <strong id={titleId} className="flex-1 truncate text-[15px]">
          {title}
        </strong>
        <button type="button" className={control} aria-label={`${t.minimize} ${title}`} title={t.minimize} onClick={() => leave(minimize)}>
          <LineIcon name="minimize" className="w-[15px]" />
        </button>
        <button
          type="button"
          className={cn(control, 'phone:hidden')}
          aria-label={`${state?.maximized ? t.restore : t.maximize} ${title}`}
          title={state?.maximized ? t.restore : t.maximize}
          onClick={() => maximize(id)}
        >
          <LineIcon name={state?.maximized ? 'restore' : 'maximize'} className="w-[15px]" />
        </button>
        <button type="button" className={cn(control, 'hover:bg-coral hover:text-ink')} aria-label={`${t.close} ${title}`} title={t.close} onClick={() => leave(close)}>
          <LineIcon name="close" className="w-[15px]" />
        </button>
      </header>
      <div
        data-body
        className="@container min-h-0 flex-1 overflow-auto overscroll-contain focus-visible:-outline-offset-4"
        {...(isReading && { tabIndex: 0, role: 'region', 'aria-labelledby': titleId })}
      >
        {children}
      </div>
      <span aria-hidden="true" onPointerDown={(event) => follow(event, 'resize')} className="absolute right-0 bottom-0 size-5 cursor-nwse-resize touch-none phone:hidden" />
    </m.section>
  );
}
