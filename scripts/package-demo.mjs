import { execFileSync } from 'node:child_process';
import { mkdir, rename } from 'node:fs/promises';

await mkdir('dist/downloads', { recursive: true });
const output = execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', 'dist/downloads'], { encoding: 'utf8' });
const [{ filename }] = JSON.parse(output);
await rename(`dist/downloads/${filename}`, 'dist/downloads/interactive-gradient.tgz');
console.log('Reusable package: dist/downloads/interactive-gradient.tgz');
