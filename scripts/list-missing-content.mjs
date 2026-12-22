// Lists every [PLACEHOLDER: ...] still in src/content, with its file and line.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('src/content');
const files = (await readdir(root, { recursive: true })).filter((file) => /\.(ts|mdx)$/.test(file) && !file.endsWith('types.ts')).sort();
let count = 0;

for (const file of files) {
  const lines = (await readFile(path.join(root, file), 'utf8')).split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const [, note] of line.matchAll(/\[PLACEHOLDER: ([^\]]+)\]/g)) {
      count += 1;
      console.log(`src/content/${file.replaceAll('\\', '/')}:${index + 1}  ${note}`);
    }
  });
}

console.log(count ? `\n${count} still missing.` : 'Nothing is missing.');
