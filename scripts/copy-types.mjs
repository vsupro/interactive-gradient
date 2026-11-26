import { copyFile } from 'node:fs/promises';
await copyFile('src/index.d.ts', 'lib/index.d.ts');
