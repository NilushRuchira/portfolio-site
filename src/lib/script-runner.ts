import { jobs } from '@/content/experience';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { skillGroups } from '@/content/skills';

export type PrintKind = 'log' | 'warn' | 'error';
type FromWorker = { type: 'print'; kind: PrintKind; text: string } | { type: 'done'; value: string | null } | { type: 'clear' | 'alive' };

const busyLimit = 5000;

/** Runs scripts in a worker, and stops any that hang. */
export class ScriptRunner {
  private worker: Worker | null = null;
  private lastSign = 0;
  private watch: ReturnType<typeof setInterval> | undefined;
  private finish: ((value: string | null) => void) | null = null;

  constructor(private readonly on: { print: (text: string, kind: PrintKind) => void; clear: () => void }) {}

  /** Resolves with the printed value of the last expression, or null. keepNames: variables carry over to the next call. */
  run(code: string, { keepNames = false } = {}): Promise<string | null> {
    const worker = this.worker ?? this.start();
    this.lastSign = Date.now();
    return new Promise((resolve) => {
      this.finish = resolve;
      worker.postMessage({ type: 'run', code, keepNames });
    });
  }

  stop(reason?: string): void {
    if (!this.worker) return;
    this.worker.terminate();
    this.worker = null;
    clearInterval(this.watch);
    if (reason) this.on.print(reason, 'error');
    this.settle(null);
  }

  private settle(value: string | null): void {
    const finish = this.finish;
    this.finish = null;
    finish?.(value);
  }

  private start(): Worker {
    const worker = new Worker('/sandbox-worker.js');
    worker.postMessage({ type: 'facts', facts: { ...profile, jobs, projects, skills: skillGroups } });
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      this.lastSign = Date.now();
      if (data.type === 'print') this.on.print(data.text, data.kind);
      else if (data.type === 'clear') this.on.clear();
      else if (data.type === 'done') this.settle(data.value);
    };
    worker.onerror = () => this.stop('Scripts cannot run in this browser.');
    this.watch = setInterval(() => {
      if (this.finish && Date.now() - this.lastSign > busyLimit) this.stop('Stopped: the script was still busy after 5 seconds.');
    }, 500);
    this.worker = worker;
    return worker;
  }
}
