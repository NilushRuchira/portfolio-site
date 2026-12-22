import { jobs } from '@/content/experience';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { starterScripts } from '@/content/scripts';
import { formatRange } from './dates';

/** The files visitors find in the terminal. Those in scripts/ can be changed, and are kept in the visitor's own browser. */
const builtIn: Record<string, string> = {
  'about.txt': [profile.name, `${profile.role} at ${profile.company}`, '', ...profile.about, '', 'Education', ...profile.education.map((e) => `${e.title}, ${e.school}`)].join('\n'),
  'contact.txt': `Email     ${profile.contact.email}\nLinkedIn  ${profile.contact.linkedin}\nGitHub    ${profile.contact.github}\nLocation  ${profile.contact.location}`,
  'experience.txt': jobs.map((job) => `${job.title}\n${formatRange(job.start, job.end)}\n${job.summary}`).join('\n\n'),
  ...Object.fromEntries(projects.map((p) => [`projects/${p.command}.txt`, `${p.name}\n${formatRange(p.start, p.end)}\nStack: ${p.stack}\n\n${p.summary}`])),
  ...Object.fromEntries(Object.entries(starterScripts).map(([name, code]) => [`scripts/${name}`, code])),
};

const storageKey = 'nilushos.files';
let saved: Record<string, string> | null = null;

function own(): Record<string, string> {
  if (saved) return saved;
  saved = {};
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (stored && typeof stored === 'object') {
      for (const [path, text] of Object.entries(stored)) if (isScript(path) && typeof text === 'string') saved[path] = text;
    }
  } catch {
    // Storage is blocked or damaged: start with the built-in files.
  }
  return saved;
}

export const isScript = (path: string): boolean => path.startsWith('scripts/');
export const readFile = (path: string): string | undefined => (Object.hasOwn(own(), path) ? own()[path] : Object.hasOwn(builtIn, path) ? builtIn[path] : undefined);
export const listFiles = (): string[] => [...new Set([...Object.keys(builtIn), ...Object.keys(own())])].sort();

export function writeScript(path: string, text: string): void {
  if (!isScript(path)) throw new Error(`Only files in scripts can be changed: ${path}`);
  own()[path] = text;
  try {
    localStorage.setItem(storageKey, JSON.stringify(own()));
  } catch {
    // Still kept until the page is closed.
  }
}

/** Names directly inside a folder. Folders end with a slash. */
export function listFolder(folder: string): string[] {
  const inside = listFiles().filter((file) => !folder || file.startsWith(`${folder}/`));
  return [
    ...new Set(
      inside.map((file) => {
        const rest = folder ? file.slice(folder.length + 1) : file;
        const slash = rest.indexOf('/');
        return slash < 0 ? rest : rest.slice(0, slash + 1);
      }),
    ),
  ];
}
