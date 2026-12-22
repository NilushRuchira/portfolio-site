// Runs visitors' JavaScript away from the page. next.config.ts gives this file its own security policy:
// it may evaluate code, and it may not reach the network.
const show = (value, depth = 0) => {
  if (typeof value === 'string') return depth ? JSON.stringify(value) : value;
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (typeof value === 'bigint') return `${value}n`;
  if (value === null || typeof value !== 'object') return String(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date) return value.toString();
  if (depth > 3) return Array.isArray(value) ? '[...]' : '{...}';
  if (value instanceof Map) return `Map ${show(Object.fromEntries(value), depth + 1)}`;
  if (value instanceof Set) return `Set ${show([...value], depth + 1)}`;
  const isList = Array.isArray(value) || ArrayBuffer.isView(value);
  const entries = isList ? Array.from(value) : Object.entries(value);
  const parts = entries.slice(0, 100).map((entry) => (isList ? show(entry, depth + 1) : `${entry[0]}: ${show(entry[1], depth + 1)}`));
  if (entries.length > 100) parts.push('...');
  if (!parts.length) return isList ? '[]' : '{}';
  const line = parts.join(', ');
  if (line.length < 68 && !line.includes('\n')) return isList ? `[${line}]` : `{ ${line} }`;
  const pad = '  '.repeat(depth + 1);
  return `${isList ? '[' : '{'}\n${parts.map((part) => pad + part).join(',\n')}\n${'  '.repeat(depth)}${isList ? ']' : '}'}`;
};

const post = self.postMessage.bind(self);
const maxLines = 2000;
let lines = 0;
const print = (kind) => (...values) => {
  lines += 1;
  if (lines < maxLines) post({ type: 'print', kind, text: values.map((value) => show(value)).join(' ') });
  else if (lines === maxLines) post({ type: 'print', kind: 'error', text: 'Too much output, the rest is hidden.' });
};
self.console = { log: print('log'), info: print('log'), debug: print('log'), table: print('log'), warn: print('warn'), error: print('error'), clear: () => post({ type: 'clear' }) };
self.print = self.console.log;
self.addEventListener('unhandledrejection', (event) => { event.preventDefault(); print('error')(event.reason); });
self.addEventListener('error', (event) => { event.preventDefault(); print('error')(event.message); });
setInterval(() => post({ type: 'alive' }), 400);

const evaluate = (0, eval);
const run = (code) => {
  try {
    return evaluate(code);
  } catch (error) {
    if (!(error instanceof SyntaxError) || !/\bawait\b/.test(code)) throw error;
    try {
      return evaluate(`(async () => (${code.trim().replace(/;$/, '')}\n))()`);
    } catch {
      return evaluate(`(async () => {${code}\n})()`);
    }
  }
};

self.addEventListener('message', async ({ data }) => {
  if (data.type === 'facts') {
    self.nilush = data.facts;
    return;
  }
  lines = 0;
  // In the terminal, names must survive to the next line, so let and const become var.
  const code = data.keepNames ? data.code.replace(/^\s*(?:let|const)\s+/, 'var ').replace(/^\s*class\s+(\w+)/, 'var $1 = class $1') : data.code;
  try {
    const value = await run(code);
    post({ type: 'done', value: value === undefined ? null : show(value, typeof value === 'string' ? 1 : 0) });
  } catch (error) {
    print('error')(error);
    post({ type: 'done', value: null });
  }
});
