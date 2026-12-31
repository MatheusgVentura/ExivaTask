import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Escreve dist/sw.js com a lista de tudo que foi gerado, incluindo os sprites baixados. */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'exivatask-sw',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== 'sw.js' && entry.name !== 'faltando.json')
        .map((entry) => join(entry.parentPath, entry.name))
        .sort();
      const template = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(template);
      for (const file of files) hash.update(file.slice(outDir.length)).update(readFileSync(file));
      const urls = files.map((file) => `.${file.slice(outDir.length).replaceAll('\\', '/')}`);
      writeFileSync(
        join(outDir, 'sw.js'),
        template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace("'__FILES__'", JSON.stringify(urls)),
      );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serviceWorker()],
});
