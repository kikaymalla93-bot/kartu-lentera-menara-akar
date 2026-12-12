// Kartu Lentera: Menara Akar - entry program (Node 22, standard library only).
//
// The game itself is the static site in game/: a roguelike deckbuilder where
// the lantern keeper climbs a root tower on a branching room map, fighting
// with a hand of original light-and-root cards against enemies whose intents
// are shown above their heads, drafting reward cards, resting, shopping and
// braving events before the boss Ibu Akar Penelan Cahaya at the top. It runs
// offline in a desktop browser with no network request: every script, style
// and sound is a file under game/ or synthesized in code.
//
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file to /output (or MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with the vendored make.fun library, using the
// same caps the kit starter uses. Play locally with `node serve.ts`, then
// open http://localhost:8080. Screenshot staging: ?shot=battle|map|reward|end
// with &seed=1 renders the four deterministic states listed in shots.json.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps, as in the kit starter: the dossier text budget, at most
// 4 screenshots of at most 256 KiB each, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Kartu Lentera: Menara Akar handed in to ' + out + ' (game/, screenshots/, dossier.json).');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exitCode = 1;
}
