'use client';

import type { MouseEvent, ReactNode } from 'react';
import type { ProjectSlug } from '@/content/types';
import { projectKey, type ProgramId } from './programs';
import { useSystem } from './system';

export function OpenButton({ program, className, children }: { program: ProgramId; className?: string; children: ReactNode }) {
  const { open } = useSystem();
  return (
    <button type="button" className={className} onClick={() => open(program)}>
      {children}
    </button>
  );
}

/** A real link to the project's own page, which opens as a window when the desktop is already here. */
export function ProjectLink({ slug, className, children }: { slug: ProjectSlug; className?: string; children: ReactNode }) {
  const { open } = useSystem();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(projectKey(slug));
  };
  return (
    <a href={`/work/${slug}`} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
