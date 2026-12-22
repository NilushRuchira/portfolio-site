/** The scripts visitors start with. The object "nilush" is available to every script. */
export const starterScripts: Record<string, string> = {
  'hello.js': `// Press Run, or type "run hello.js" in the terminal.
const name = nilush.name.split(' ')[0];

console.log('Hello from ' + name + "'s machine.");

for (let i = 1; i <= 5; i++) {
  console.log('*'.repeat(i));
}
`,
  'career.js': `// The object "nilush" holds everything on this site.
for (const job of nilush.jobs) {
  console.log(job.start, '-', job.end || 'now    ', job.title);
}

console.log('Projects:', nilush.projects.map(p => p.name));
`,
  'primes.js': `// Real JavaScript, running in your browser.
const start = performance.now();
const primes = [];

for (let n = 2; primes.length < 5000; n++) {
  if (primes.every(p => p * p > n || n % p)) primes.push(n);
}

console.log('The 5000th prime is', primes.at(-1));
console.log('Found in', Math.round(performance.now() - start), 'ms');
`,
};
