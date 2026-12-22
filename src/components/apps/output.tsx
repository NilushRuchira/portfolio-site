import type { PrintKind } from '@/lib/script-runner';

export type LineKind = PrintKind | 'value' | 'dim' | 'command';
export interface Line {
  id: number;
  text: string;
  kind: LineKind;
}

const colors: Record<LineKind, string> = { log: '', warn: 'text-warn', error: 'text-alert', value: 'text-lime', dim: 'text-dim', command: 'mt-1.5 text-white' };

let nextId = 0;
export const line = (text: string, kind: LineKind = 'log'): Line => ({ id: nextId++, text, kind });

export function Output({ lines }: { lines: Line[] }) {
  return lines.map(({ id, text, kind }) => (
    <div key={id} className={`min-h-[1lh] whitespace-pre-wrap wrap-anywhere ${colors[kind]}`}>
      {text}
    </div>
  ));
}
