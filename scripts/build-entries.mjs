import { build } from 'vite';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const entries = [
  { input: 'src/background/service-worker.ts', output: 'background/service-worker.js' },
  { input: 'src/content-scripts/main.ts', output: 'content-scripts/main.js' },
  { input: 'src/offscreen/offscreen.ts', output: 'offscreen/offscreen.js' },
  { input: 'src/popup/popup.ts', output: 'popup/popup.js' },
];

function createBaseConfig() {
  return {
    resolve: {
      alias: {
        '@shared': join(root, 'src/shared'),
        '@background': join(root, 'src/background'),
        '@content': join(root, 'src/content-scripts'),
      },
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    },
    build: {
      outDir: join(root, 'dist'),
      sourcemap: false,
      minify: process.env.NODE_ENV === 'production',
    },
  };
}

async function buildEntries() {
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (!entry) continue;

    await build({
      ...createBaseConfig(),
      build: {
        ...createBaseConfig().build,
        emptyOutDir: index === 0,
        rollupOptions: {
          input: join(root, entry.input),
          output: {
            format: 'es',
            entryFileNames: entry.output,
            inlineDynamicImports: true,
          },
        },
      },
    });
  }
}

await buildEntries();
