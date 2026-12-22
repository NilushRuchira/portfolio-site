'use client';

import dynamic from 'next/dynamic';
import { createContext, useCallback, useContext, useMemo, useReducer, useState, type ReactNode } from 'react';
import type { WindowKey } from './programs';

export interface WindowState {
  key: WindowKey;
  minimized: boolean;
  maximized: boolean;
  z: number;
  /** Position in the cascade. */
  slot: number;
  /** Goes up each time the window is asked for, so it can take focus again. */
  asked: number;
  /** What to load: an address for the browser, a file for the script editor. */
  target?: string;
}

type Action =
  | { type: 'open'; key: WindowKey; target?: string }
  | { type: 'close' | 'minimize' | 'maximize' | 'raise'; key: WindowKey }
  | { type: 'closeAll' };

const highest = (windows: WindowState[]) => Math.max(0, ...windows.map((w) => w.z));

function reduce(windows: WindowState[], action: Action): WindowState[] {
  if (action.type === 'closeAll') return windows.length ? [] : windows;
  const current = windows.find((w) => w.key === action.key);
  const update = (change: Partial<WindowState>) => windows.map((w) => (w.key === action.key ? { ...w, ...change } : w));

  switch (action.type) {
    case 'open':
      if (current) return update({ minimized: false, z: highest(windows) + 1, asked: current.asked + 1, target: action.target ?? current.target });
      return [
        ...windows,
        { key: action.key, minimized: false, maximized: false, z: highest(windows) + 1, slot: windows.length % 5, asked: 1, target: action.target },
      ];
    case 'close':
      return windows.filter((w) => w.key !== action.key);
    case 'minimize':
      return update({ minimized: true });
    case 'maximize':
      return update({ maximized: !current?.maximized });
    case 'raise':
      return current && current.z < highest(windows) ? update({ z: highest(windows) + 1 }) : windows;
  }
}

/** off: nothing. full: the Linux log, then the code rain. rain: the rain alone, for the terminal's matrix command. */
export type BootMode = 'off' | 'full' | 'rain';
/** soft: the desktop is blurred behind the rain. clearing: it is coming into focus. */
export type DesktopFocus = 'sharp' | 'soft' | 'clearing';

interface System {
  windows: WindowState[];
  active: WindowKey | null;
  boot: BootMode;
  desktopFocus: DesktopFocus;
  open: (key: WindowKey, target?: string) => void;
  close: (key: WindowKey) => void;
  minimize: (key: WindowKey) => void;
  maximize: (key: WindowKey) => void;
  raise: (key: WindowKey) => void;
  closeAll: () => void;
  start: (mode: Exclude<BootMode, 'off'>) => void;
}

const SystemContext = createContext<System | null>(null);

export function useSystem(): System {
  const system = useContext(SystemContext);
  if (!system) throw new Error('useSystem needs a SystemProvider above it');
  return system;
}

const BootOverlay = dynamic(() => import('../boot/boot-overlay').then((m) => m.BootOverlay), { ssr: false });

export function SystemProvider({ children, opened }: { children: ReactNode; opened?: WindowKey }) {
  const [windows, dispatch] = useReducer(reduce, opened, (key): WindowState[] =>
    key ? [{ key, minimized: false, maximized: true, z: 1, slot: 0, asked: 0 }] : [],
  );
  const [boot, setBoot] = useState<BootMode>('off');
  const [desktopFocus, setDesktopFocus] = useState<DesktopFocus>('sharp');

  const actions = useMemo(
    () => ({
      open: (key: WindowKey, target?: string) => dispatch({ type: 'open', key, target }),
      close: (key: WindowKey) => dispatch({ type: 'close', key }),
      minimize: (key: WindowKey) => dispatch({ type: 'minimize', key }),
      maximize: (key: WindowKey) => dispatch({ type: 'maximize', key }),
      raise: (key: WindowKey) => dispatch({ type: 'raise', key }),
      closeAll: () => dispatch({ type: 'closeAll' }),
      start: (mode: Exclude<BootMode, 'off'>) => setBoot(mode),
    }),
    [],
  );

  const finish = useCallback(() => {
    setBoot('off');
    setDesktopFocus('sharp');
  }, []);

  const value = useMemo<System>(() => {
    const top = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0];
    return { ...actions, windows, boot, desktopFocus, active: top?.key ?? null };
  }, [actions, windows, boot, desktopFocus]);

  return (
    <SystemContext value={value}>
      {children}
      {boot !== 'off' && <BootOverlay mode={boot} onDesktopFocus={setDesktopFocus} onCovered={actions.closeAll} onDone={finish} />}
    </SystemContext>
  );
}
