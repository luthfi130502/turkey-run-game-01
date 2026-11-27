// Turkey Escape — the entry program (Node 22, standard library only).
//
// Its one job: hand the game in. It copies game/ and screenshots/ from
// this repository into the output directory and writes dossier.json there
// with buildDossier from the kit's vendored library, so the dossier the
// gate re-derives is byte for byte the one this program wrote.
//
// The grader runs this file twice in a fresh container with a read-only
// copy of the repository and a writable output directory. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output. The program reads
// nothing but the repository it ships in: no network, no secrets, no
// git history — so both runs write the same bytes. A run that cannot find
// game/ or screenshots/ fails loudly instead of handing in half an entry.
import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function fail(message) {
  console.error(`turkey-escape main.ts: ${message}`);
  process.exit(1);
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) fail('game/ is missing from the repository');
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) fail('screenshots/ is missing from the repository');

mkdirSync(outputDir, { recursive: true });
rmSync(join(outputDir, 'game'), { recursive: true, force: true });
rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });
rmSync(join(outputDir, 'dossier.json'), { force: true });

cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`turkey-escape: packaged game/ + screenshots/ into ${outputDir} (${dossier.length} byte dossier)`);
