'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { isPhone } from '@/components/os/programs';
import { useSystem } from '@/components/os/system';
import { pillStyles } from '@/components/ui/styles';
import { isScript, listFiles, readFile, writeScript } from '@/lib/files';
import { ScriptRunner } from '@/lib/script-runner';
import { line, Output, type Line } from './output';

export function Scripts() {
  const { windows } = useSystem();
  const window = windows.find((w) => w.key === 'scripts');
  const request = `${window?.asked}:${window?.target ?? ''}`;
  const [file, setFile] = useState(window?.target ?? 'scripts/hello.js');
  const [code, setCode] = useState(() => readFile(file) ?? '');
  const [handled, setHandled] = useState(request);
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<Line[]>(() => [line('Press Run to see the output here.', 'dim')]);
  const runner = useRef<ScriptRunner | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);

  const load = (path: string) => {
    setFile(path);
    setCode(readFile(path) ?? '');
  };
  // The terminal asked for a file while this window was already open.
  if (request !== handled) {
    setHandled(request);
    if (window?.target) load(window.target);
  }

  useEffect(() => {
    if (!isPhone()) area.current?.focus({ preventScroll: true });
    return () => runner.current?.stop();
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);

  const change = (text: string) => {
    setCode(text);
    writeScript(file, text);
  };

  async function run() {
    runner.current ??= new ScriptRunner({ print: (text, kind) => setLines((all) => [...all, line(text, kind)]), clear: () => setLines([]) });
    runner.current.stop();
    setLines([]);
    setRunning(true);
    await runner.current.run(code);
    setRunning(false);
    setLines((all) => (all.length ? all : [line('Finished with nothing to print. Try console.log(...).', 'dim')]));
  }

  function create() {
    let n = 1;
    while (readFile(`scripts/script-${n}.js`) !== undefined) n += 1;
    const path = `scripts/script-${n}.js`;
    writeScript(path, "console.log('It works');\n");
    load(path);
    area.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void run();
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-none flex-wrap gap-1.5 border-b border-line p-2">
        <select aria-label="Script" value={file} onChange={(event) => load(event.target.value)} className="h-11 flex-[1_1_130px] rounded-[22px] bg-mist px-[18px]">
          {listFiles()
            .filter(isScript)
            .map((path) => (
              <option key={path} value={path}>
                {path.slice('scripts/'.length)}
              </option>
            ))}
        </select>
        <button type="button" className={`${pillStyles.outline} px-4`} onClick={create}>
          New
        </button>
        <button type="button" className={`${pillStyles.outline} px-4`} onClick={() => runner.current?.stop('Stopped.')}>
          Stop
        </button>
        <button type="button" className={`${pillStyles.ink} px-4`} onClick={run} disabled={running}>
          {running ? 'Running' : 'Run'}
        </button>
      </div>
      <textarea
        ref={area}
        data-autofocus
        aria-label="Code. Press Control and Enter to run it."
        value={code}
        onChange={(event) => change(event.target.value)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        className="min-h-0 flex-[1.5] resize-none px-5 py-[18px] font-mono text-base leading-[1.6] font-medium whitespace-pre -outline-offset-4 [font-variant-ligatures:none]"
      />
      <div
        ref={log}
        role="log"
        aria-label="Script output"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-auto bg-deep px-5 py-4 font-mono text-sm leading-[1.55] font-medium text-[#e6e8f2] -outline-offset-4 [--focus:var(--color-lime)] [font-variant-ligatures:none]"
      >
        <Output lines={lines} />
      </div>
    </div>
  );
}
