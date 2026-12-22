/** Text that may still hold a [PLACEHOLDER: ...] note. `npm run missing` lists every one. */
export type Copy = string;

/** Year and month, such as "2025-05". */
export type YearMonth = `${number}-${number}`;

export interface Profile {
  name: string;
  role: string;
  company: string;
  tagline: string;
  intro: string;
  about: Copy[];
  education: { title: string; school: string }[];
  contact: { email: Copy; linkedin: Copy; github: Copy; location: Copy };
  cvFile: Copy;
}

export interface Job {
  title: string;
  start: YearMonth;
  /** null while the job is current. */
  end: YearMonth | null;
  summary: Copy;
}

export interface SkillGroup {
  use: string;
  skills: string[];
}

export type ProjectSlug = 'broker-management-system' | 'janashakthi-avo' | 'lolc-customer-portal' | 'base-neo';

export interface Project {
  slug: ProjectSlug;
  /** The short word visitors type in the terminal: open avo. */
  command: string;
  name: string;
  shortName: string;
  start: YearMonth | null;
  end: YearMonth | null;
  summary: string;
  stack: Copy;
  image: { src: string; width: number; height: number; alt: string };
}

export interface Part {
  id: 'graphics-card' | 'processor' | 'memory' | 'drive' | 'cable';
  heading: string;
  body: string;
}
