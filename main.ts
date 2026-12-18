// Lanternfall — Duel of the Four Suits, entered for make.fun's card-game bounty.
//
// The game itself is the static site in game/ (plain ES modules on a canvas,
// no libraries, no network). This program hands it in: it copies game/ and
// screenshots/ next to itself into the output directory and writes
// dossier.json with the vendored make.fun library, under the scorer's caps.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in for
// /output:   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with:   node serve.ts   then open the printed address.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: four screenshots at most, each at most 256 KiB, the game
// tree bounded in file count, total bytes and path length, and the dossier
// text budget that shapes how much source the judge reads.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Lanternfall handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
