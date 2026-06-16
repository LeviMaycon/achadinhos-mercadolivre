import { cpSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

mkdirSync(join(dist, 'popup'), { recursive: true });
mkdirSync(join(dist, 'offscreen'), { recursive: true });
mkdirSync(join(dist, 'assets'), { recursive: true });

copyFileSync(join(root, 'manifest.dist.json'), join(dist, 'manifest.json'));
copyFileSync(join(root, 'src/popup/popup.html'), join(dist, 'popup/popup.html'));
copyFileSync(join(root, 'src/offscreen/offscreen.html'), join(dist, 'offscreen/offscreen.html'));

if (existsSync(join(root, 'assets/logo.png'))) {
  cpSync(join(root, 'assets/logo.png'), join(dist, 'assets/logo.png'));
}

console.log('Post-build: manifest, popup, and assets copied to dist/');
