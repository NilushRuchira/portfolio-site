import type { ReactNode } from 'react';

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4 } as const;
const shapes = {
  minimize: 'M5 18h14',
  maximize: 'M5 5h14v14H5z',
  restore: 'M8 8h11v11H8zM5 15V5h10',
  close: 'm5 5 14 14M19 5 5 19',
  back: 'M15 4 7 12l8 8',
  forward: 'm9 4 8 8-8 8',
  home: 'M4 11 12 4l8 7v9H4z',
  down: 'M12 3v17M5 13l7 7 7-7',
  chevron: 'm6 9 6 6 6-6',
} as const;

export function LineIcon({ name, className }: { name: keyof typeof shapes; className?: string }) {
  return (
    <Icon className={className}>
      <path d={shapes[name]} {...line} />
    </Icon>
  );
}

const lime = 'var(--color-lime)';
const ink = 'var(--color-ink)';
const cobalt = 'var(--color-cobalt)';
const warn = 'var(--color-warn)';

export const programIcons = {
  projects: (
    <Icon>
      <path d="M2 6.5A1.5 1.5 0 0 1 3.5 5H9l2 2.5h9.5A1.5 1.5 0 0 1 22 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5z" fill={lime} />
      <path d="M2 10h20v2H2z" fill={ink} opacity=".18" />
    </Icon>
  ),
  about: (
    <Icon>
      <circle cx="12" cy="8" r="5" fill={ink} />
      <path d="M2.5 22c0-11 19-11 19 0z" fill={ink} />
    </Icon>
  ),
  experience: (
    <Icon>
      <path d="M3 21v-6h4v6zM10 21V9h4v12zM17 21V3h4v18z" fill={ink} />
    </Icon>
  ),
  terminal: (
    <Icon>
      <path d="m4 6 6 6-6 6" fill="none" stroke={lime} strokeWidth="3" />
      <path d="M12 18h8" stroke="#fff" strokeWidth="3" />
    </Icon>
  ),
  browser: (
    <Icon>
      <circle cx="12" cy="12" r="9.5" fill="#fff" />
      <path d="M2.5 12h19M12 2.5c-7 6-7 13 0 19c7-6 7-13 0-19" fill="none" stroke={cobalt} strokeWidth="2" />
    </Icon>
  ),
  scripts: (
    <Icon>
      <path d="M8.5 6 3 12l5.5 6M15.5 6 21 12l-5.5 6" fill="none" stroke="#fff" strokeWidth="3" />
    </Icon>
  ),
  contact: (
    <Icon>
      <path d="M2 5h20v14H2z" fill="#fff" />
      <path d="m2 6 10 8L22 6" fill="none" stroke={ink} strokeWidth="2" />
    </Icon>
  ),
  settings: (
    <Icon>
      <circle cx="12" cy="12" r="9" fill="none" stroke={ink} strokeWidth="3.4" strokeDasharray="3.53 3.54" />
      <circle cx="12" cy="12" r="7.6" fill={ink} />
      <circle cx="12" cy="12" r="3" fill={warn} />
    </Icon>
  ),
} as const;
