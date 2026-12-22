import type { ProjectSlug } from '@/content/types';

export const dockPrograms = ['projects', 'about', 'experience', 'terminal', 'browser', 'scripts', 'contact', 'settings'] as const;
export type DockProgram = (typeof dockPrograms)[number];
export type ProgramId = DockProgram | 'snake';
export type WindowKey = ProgramId | `project:${ProjectSlug}`;

interface ProgramInfo {
  name: string;
  /** Tile color in the dock. */
  tile: string;
  width: number;
  height: number;
  dark?: boolean;
}

export const programs: Record<ProgramId, ProgramInfo> = {
  projects: { name: 'Projects', tile: 'var(--color-ink)', width: 760, height: 520 },
  about: { name: 'About me', tile: 'var(--color-lime)', width: 780, height: 540 },
  experience: { name: 'Experience', tile: 'var(--color-coral)', width: 780, height: 560 },
  terminal: { name: 'Terminal', tile: 'var(--color-deep)', width: 720, height: 460, dark: true },
  browser: { name: 'Browser', tile: 'var(--color-cobalt)', width: 900, height: 600 },
  scripts: { name: 'Scripts', tile: 'var(--color-soft)', width: 780, height: 560 },
  contact: { name: 'Contact', tile: 'var(--color-coral)', width: 520, height: 620 },
  settings: { name: 'Settings', tile: 'var(--color-warn)', width: 600, height: 620 },
  snake: { name: 'Snake', tile: 'var(--color-deep)', width: 440, height: 520, dark: true },
};

export const programOf = (key: WindowKey): ProgramId => (key.startsWith('project:') ? 'projects' : (key as ProgramId));
export const projectKey = (slug: ProjectSlug): WindowKey => `project:${slug}`;
export const isPhone = (): boolean => window.matchMedia('(max-width: 719px)').matches;
