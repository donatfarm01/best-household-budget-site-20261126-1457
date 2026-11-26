// DompetKita — household budget site entry (Node 22, standard library only).
//
// The site itself is plain static files in app/ (ES modules, CSS, no build
// step, nothing fetched over the network). This program hands it in: it copies
// app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (screenshots, the first
// load's files and bytes, and the source), using the vendored make.fun
// library. vendor/makefun-frontend.ts is the kit's copy, left unchanged:
// the scorer requires dossier.json to be byte for byte what its own copy
// of that library writes.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const appSource = join(rootDir, 'app');
const shotsSource = join(rootDir, 'screenshots');

mkdirSync(outDir, { recursive: true });
cpSync(appSource, join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(outDir, 'screenshots'), { recursive: true });
}

// Caps the scorer applies (see the competition's gate): the dossier text is
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, app/ at most
// 993 files and directories and 16 MiB in all.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
