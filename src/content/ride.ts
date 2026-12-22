import type { Part } from './types';

/** The captions beside each part of the machine, in scroll order. */
export const parts: Part[] = [
  {
    id: 'graphics-card',
    heading: 'Interfaces',
    body: 'The graphics card runs on Angular and React, the part people see. On Janashakthi AVO, Angular replaced a Java Swing desktop app.',
  },
  { id: 'processor', heading: 'Services', body: 'NestJS, Node.js and .NET Core do the work behind the screen.' },
  { id: 'memory', heading: 'Languages', body: 'TypeScript, JavaScript and C# are the ones I keep in memory.' },
  {
    id: 'drive',
    heading: 'Data',
    body: 'MongoDB and PostgreSQL keep what matters. On Janashakthi AVO, an old SQL database became MongoDB.',
  },
  {
    id: 'cable',
    heading: 'Shipping',
    body: 'Git, GitLab and CI/CD carry it down the wire. Keep scrolling to start the computer.',
  },
];
