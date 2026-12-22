'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { isPhone, programs, projectKey, type ProgramId } from '@/components/os/programs';
import { useSystem } from '@/components/os/system';
import { jobs } from '@/content/experience';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { skillGroups } from '@/content/skills';
import { countMonths, formatRange, formatSpan } from '@/lib/dates';
import { isScript, listFiles, listFolder, readFile, writeScript } from '@/lib/files';
import { ScriptRunner } from '@/lib/script-runner';
import { line, Output, type Line, type LineKind } from './output';

const help = [
  ['ls, cd, cat', 'look around the files'],
  ['open <name>', 'open a project or a program: open avo, open browser'],
  ['run <file>', 'run a script: run hello.js'],
  ['edit <file>', 'write a script of your own'],
  ['js', 'type JavaScript line by line'],
  ['experience', 'where I have worked'],
  ['skills', 'what I work with'],
  ['hire nilush', 'how to reach me'],
  ['clear', 'empty the screen'],
]
  .map(([command = '', meaning = '']) => command.padEnd(14) + meaning)
  .join('\n');

const looksLikeCode = (text: string) => /[()=;+*[\]{}`'"<>%]|^\d|^nilush\b/.test(text);

/** Turns what was typed into a path from the home folder. */
function resolvePath(folder: string, typed = ''): string {
  const parts = /^[/~]/.test(typed) ? [] : folder.split('/').filter(Boolean);
  for (const part of typed.replace(/^~\/?/, '').replace(/^\/(home\/guest\/?)?/, '').split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/');
}

function findFile(folder: string, typed: string, usualFolder: string): string | undefined {
  const path = resolvePath(folder, typed);
  return [path, `${path}.js`, `${path}.txt`, `${usualFolder}/${typed}`, `${usualFolder}/${typed}.js`, `${usualFolder}/${typed}.txt`].find((p) => readFile(p) !== undefined);
}

export function Terminal() {
  const system = useSystem();
  const [lines, setLines] = useState<Line[]>(() => [line('NilushOS terminal. Type help, or try run career.js')]);
  const [text, setText] = useState('');
  const [folder, setFolder] = useState('');
  const [mode, setMode] = useState<'shell' | 'js'>('shell');
  const [busy, setBusy] = useState(false);
  const past = useRef<string[]>([]);
  const position = useRef(0);
  const runner = useRef<ScriptRunner | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  const say = (content: string, kind: LineKind = 'log') => setLines((all) => [...all.slice(-3000), line(content, kind)]);
  const clear = () => setLines([]);
  const prompt = mode === 'js' ? '> ' : `guest@nilush:~${folder && `/${folder}`}$ `;

  useEffect(() => {
    if (!isPhone()) input.current?.focus({ preventScroll: true });
    return () => runner.current?.stop();
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [lines, busy]);

  async function runCode(code: string, isFile: boolean) {
    runner.current ??= new ScriptRunner({ print: say, clear });
    setBusy(true);
    const value = await runner.current.run(code, { keepNames: !isFile });
    setBusy(false);
    if (value !== null && !isFile) say(value, 'value');
    input.current?.focus({ preventScroll: true });
  }

  const isFolder = (path: string) => !path || listFiles().some((file) => file.startsWith(`${path}/`));

  const commands: Record<string, (args: string[]) => void | Promise<void>> = {
    help: () => say(`${help}\n\nYou can also type JavaScript straight away: [1, 2, 3].map(n => n * n)`),
    ls: ([target]) => {
      const path = resolvePath(folder, target);
      if (readFile(path) !== undefined) say(path);
      else if (isFolder(path)) say(listFolder(path).join('   '));
      else say(`ls: ${target}: no such folder`, 'error');
    },
    cd: ([target]) => {
      const path = resolvePath(folder, target ?? '~');
      if (isFolder(path)) setFolder(path);
      else say(`cd: ${target}: no such folder`, 'error');
    },
    pwd: () => say(`/home/guest${folder && `/${folder}`}`),
    cat: ([target]) => {
      const file = target && findFile(folder, target, 'projects');
      if (file) say(readFile(file) ?? '');
      else say(target ? `cat: ${target}: no such file` : 'cat: name a file, for example cat about.txt', 'error');
    },
    open: (args) => {
      const name = args.join(' ').toLowerCase();
      if (!name) return say('open: name a project or program, for example open avo', 'error');
      const program = (Object.keys(programs) as ProgramId[]).find((id) => id === name || programs[id].name.toLowerCase() === name);
      const project = projects.find((p) => p.command === name || p.name.toLowerCase().includes(name));
      const file = findFile(folder, name, 'scripts');
      if (program) system.open(program);
      else if (project) system.open(projectKey(project.slug));
      else if (file && isScript(file)) system.open('scripts', file);
      else if (file) say(readFile(file) ?? '');
      else if (/^\S+\.[a-z]{2,}/.test(name)) system.open('browser', args[0]);
      else say(`open: cannot find ${name}. Try open avo, broker, lolc or neo.`, 'error');
    },
    run: async ([target]) => {
      const file = target && findFile(folder, target, 'scripts');
      if (file && file.endsWith('.js')) await runCode(readFile(file) ?? '', true);
      else say(target ? `run: ${target}: no such script` : `run: name a script. You have ${listFolder('scripts').join(', ')}`, 'error');
    },
    edit: ([target = 'hello.js']) => {
      let file = findFile(folder, target, 'scripts');
      if (!file) {
        file = `scripts/${target.replace(/[^\w.-]/g, '-').replace(/(\.js)?$/, '.js')}`;
        writeScript(file, '');
      }
      if (isScript(file)) system.open('scripts', file);
      else say('edit: only files in scripts can be changed', 'error');
    },
    js: () => {
      setMode('js');
      say('JavaScript. Values and functions stay until you leave. Type exit to go back.', 'dim');
    },
    experience: () => say(jobs.map((job) => formatRange(job.start, job.end).padEnd(23) + job.title).join('\n')),
    skills: () => say(skillGroups.map((group) => group.use.padEnd(23) + group.skills.join(', ')).join('\n')),
    whoami: () => say(`guest. The person you came for is ${profile.name}, ${profile.role.toLowerCase()}.`),
    hire: () => {
      say('Good choice. Opening contact.', 'value');
      system.open('contact');
    },
    neofetch: () => {
      const start = jobs.at(-1)?.start;
      const uptime = start ? formatSpan(countMonths(start, null)) : '';
      say(['NilushOS', `Host        ${profile.company}`, `Role        ${profile.role}`, `Uptime      ${uptime}`, ...skillGroups.map((g) => `${g.use.padEnd(21)}${g.skills.join(', ')}`)].join('\n'), 'value');
    },
    echo: (args) => say(args.join(' ')),
    date: () => say(new Date().toString()),
    history: () => say(past.current.map((entry, i) => `${String(i + 1).padStart(4)}  ${entry}`).join('\n')),
    clear,
    matrix: () => system.start('rain'),
    snake: () => system.open('snake'),
    reboot: () => system.start('full'),
    exit: () => system.close('terminal'),
    uname: () => say('NilushOS 6.12.0'),
    rm: () => say('rm: nice try', 'error'),
    sudo: ([what]) => (what === 'hire' ? commands.hire?.([]) : say('guest is not in the sudoers file. This incident will not be reported.', 'error')),
  };
  const aliases: Record<string, string> = { node: 'run', dir: 'ls', cls: 'clear', ps: 'experience' };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const entry = text.trim();
    setText('');
    say(prompt + entry, 'command');
    if (!entry) return;
    past.current.push(entry);
    position.current = past.current.length;

    if (mode === 'js') {
      if (/^(\.?exit|quit)(\(\))?$/.test(entry)) return setMode('shell');
      return runCode(entry, false);
    }
    const [first = '', ...args] = entry.split(/\s+/);
    const name = aliases[first.toLowerCase()] ?? first.toLowerCase();
    if (Object.hasOwn(commands, name) && !/^\w+\s*[=.(]/.test(entry)) await commands[name]?.(args);
    else if (looksLikeCode(entry)) await runCode(entry, false);
    else say(`${first}: command not found. Type help to see what works.`, 'error');
  }

  function complete() {
    const words = text.split(' ');
    const last = words.pop() ?? '';
    const cut = last.lastIndexOf('/') + 1;
    const files = listFolder(cut ? resolvePath(folder, last.slice(0, cut)) : folder).map((name) => last.slice(0, cut) + name);
    const scriptsOnly = /^(run|edit|node)$/.test(words[0] ?? '') && !cut;
    const names = words[0] === 'open' ? [...files, ...projects.map((p) => p.command), ...Object.keys(programs)] : scriptsOnly ? listFolder('scripts') : files;
    const matches = [...new Set(words.length ? names : Object.keys(commands))].filter((name) => name.startsWith(last));
    if (matches.length === 1) setText([...words, matches[0]].join(' ') + (matches[0]?.endsWith('/') ? '' : ' '));
    else if (matches.length) say(matches.join('   '), 'dim');
    return matches.length > 0;
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      position.current = Math.max(0, Math.min(past.current.length, position.current + (event.key === 'ArrowUp' ? -1 : 1)));
      setText(past.current[position.current] ?? '');
    } else if (event.ctrlKey && event.key === 'c' && field.selectionStart === field.selectionEnd) {
      event.preventDefault();
      if (busy) runner.current?.stop('^C');
      else {
        say(`${prompt}${text}^C`, 'command');
        setText('');
      }
    } else if (event.ctrlKey && event.key === 'l') {
      event.preventDefault();
      clear();
    } else if (event.key === 'Tab' && !event.shiftKey && text && mode === 'shell' && complete()) event.preventDefault();
  }

  return (
    // Clicking anywhere puts the cursor back in the input, which stays reachable by keyboard on its own.
    <div
      className="min-h-full cursor-text px-[18px] pt-4 pb-5 font-mono text-[15px] leading-[1.55] font-medium text-[#e6e8f2] phone:text-sm [font-variant-ligatures:none]"
      onClick={() => !String(window.getSelection()) && input.current?.focus({ preventScroll: true })}
    >
      <div role="log" aria-label="Terminal output">
        <Output lines={lines} />
      </div>
      <form onSubmit={submit} className="mt-1.5 flex">
        <span aria-hidden="true" className="whitespace-pre text-lime">
          {busy ? '' : prompt}
        </span>
        <input
          ref={input}
          data-autofocus
          aria-label="Terminal input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="flex-1 bg-transparent text-inherit text-white caret-lime outline-none phone:text-base"
        />
      </form>
      <div ref={end} />
    </div>
  );
}
