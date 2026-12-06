// Lettertide entry program (Node 22, standard library only).
// Hands in the static game in game/ plus its screenshots: copies both beside
// this file into /output (MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, exactly as the scorer recomputes it.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const part of ['game', 'screenshots']) {
  if (!existsSync(join(here, part))) {
    console.error(`lettertide: ${part}/ is missing beside main.ts, nothing handed in`);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`lettertide: game, screenshots and dossier.json (${dossier.length} bytes) written to ${out}`);
  console.log('lettertide: hold back the sea with words — entry ready');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`lettertide: dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
