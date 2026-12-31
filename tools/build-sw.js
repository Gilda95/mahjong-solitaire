// Aggiorna in sw.js l'elenco dei file da conservare per l'uso senza connessione.
//
//      npm run offline
//
// Va eseguito dopo ogni modifica, prima di pubblicare: dal contenuto dei file
// dipende la versione della copia, cioè quando i telefoni si aggiornano.

import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const FOLDERS = ['css', 'icons', 'js', 'themes'];

export async function buildServiceWorker() {
  const nested = await Promise.all(FOLDERS.map(async (folder) => {
    const entries = await readdir(new URL(folder, root), { recursive: true, withFileTypes: true });
    return entries.filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => `${(e.parentPath ?? e.path).replace(/\\/g, '/')}/${e.name}`)
      .map((path) => path.slice(path.lastIndexOf(`/${folder}/`) + 1).replace(/\/+/g, '/'));
  }));
  // Ordine per codice dei caratteri: uguale su ogni computer.
  const files = ['index.html', 'manifest.webmanifest', ...nested.flat()].sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(await readFile(new URL(file, root)));
  const source = await readFile(new URL('sw.js', root), 'utf8');
  return source
    .replace(/const VERSION = '.*';/, `const VERSION = '${hash.digest('hex').slice(0, 12)}';`)
    .replace(/const FILES = \[[^]*?\];/, `const FILES = [\n${files.map((f) => `  '${f}',\n`).join('')}];`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await writeFile(new URL('sw.js', root), await buildServiceWorker());
}
