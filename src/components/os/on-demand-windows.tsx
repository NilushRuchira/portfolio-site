'use client';

import { AnimatePresence } from 'motion/react';
import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { projects } from '@/content/projects';
import type { ProjectSlug } from '@/content/types';
import { programs, projectKey } from './programs';
import { useSystem } from './system';
import { Window } from './window';

const Loading = () => <p className="p-5 text-soft">Opening</p>;
const interactive = {
  terminal: dynamic(() => import('@/components/apps/terminal').then((m) => m.Terminal), { ssr: false, loading: Loading }),
  browser: dynamic(() => import('@/components/apps/browser').then((m) => m.Browser), { ssr: false, loading: Loading }),
  scripts: dynamic(() => import('@/components/apps/scripts').then((m) => m.Scripts), { ssr: false, loading: Loading }),
  settings: dynamic(() => import('@/components/apps/settings').then((m) => m.Settings), { ssr: false, loading: Loading }),
  snake: dynamic(() => import('@/components/apps/snake').then((m) => m.Snake), { ssr: false, loading: Loading }),
} as const;

/** Windows that exist only while they are open. Each program's code is fetched the first time it is used. */
export function OnDemandWindows({ details }: { details: Record<ProjectSlug, ReactNode> }) {
  const { windows } = useSystem();
  const isOpen = (key: string) => windows.some((w) => w.key === key);

  return (
    <AnimatePresence initial={false}>
      {projects
        .filter((project) => isOpen(projectKey(project.slug)))
        .map((project) => (
          <Window key={project.slug} id={projectKey(project.slug)} title={project.name} isReading>
            {details[project.slug]}
          </Window>
        ))}
      {(Object.keys(interactive) as (keyof typeof interactive)[]).filter(isOpen).map((id) => {
        const Program = interactive[id];
        return (
          <Window key={id} id={id} title={programs[id].name}>
            <Program />
          </Window>
        );
      })}
    </AnimatePresence>
  );
}
