import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.cpSync(srcDir, path.join(distDir, 'src'), { recursive: true });
fs.copyFileSync(path.join(rootDir, 'package.json'), path.join(distDir, 'package.json'));

console.log('Build succeeded: artifact written to dist/');
