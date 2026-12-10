import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const srcFile = resolve(__dirname, '../dist/catalog.js');
const destDir = resolve(__dirname, '../../../apps/web/public/embed');
const destFile = resolve(destDir, 'catalog.js');

mkdirSync(destDir, { recursive: true });
copyFileSync(srcFile, destFile);
console.log(`[fuel-club/widget] Copied catalog.js -> ${destFile}`);
