// main.ts — hands Ember Vale in: copies game/ and screenshots/ from this
// repository to the output directory and writes dossier.json with the kit's
// buildDossier, byte for byte as the scorer rebuilds it. Node 22, stdlib only,
// deterministic: two runs write identical bytes.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeSorted(sourceDir: string, targetDir: string): string[] {
  const copied: string[] = [];
  mkdirSync(targetDir, { recursive: true });
  const names = readdirSync(sourceDir).sort();
  for (const name of names) {
    const source = join(sourceDir, name);
    const target = join(targetDir, name);
    if (statSync(source).isDirectory()) {
      copied.push(...copyTreeSorted(source, target));
    } else {
      copyFileSync(source, target);
      copied.push(target);
    }
  }
  return copied;
}

function handInEmberVale(): void {
  const gameSource = join(repoRoot, 'game');
  const shotsSource = join(repoRoot, 'screenshots');
  if (!existsSync(join(gameSource, 'index.html'))) {
    throw new Error('game/index.html is missing — nothing to hand in');
  }
  // The gate takes 3 or 4 screenshots, each at most 256 KiB: fail loudly here
  // rather than handing in an entry the scorer would mark invalid.
  const shotNames = readdirSync(shotsSource).filter((name) => !name.startsWith('.')).sort();
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotNames.length}`);
  }
  for (const name of shotNames) {
    const bytes = statSync(join(shotsSource, name)).size;
    if (bytes > 262144) throw new Error(`screenshot ${name} is ${bytes} bytes, over the 262144 cap`);
  }
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTreeSorted(gameSource, join(outputDir, 'game'));
  const shotFiles = copyTreeSorted(shotsSource, join(outputDir, 'screenshots'));
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  // dossier.json is written last, only once game/ and screenshots/ are fully
  // copied, so the output is never a dossier pointing at half a game.
  if (!existsSync(join(outputDir, 'game', 'index.html')) || shotFiles.length !== shotNames.length) {
    throw new Error('copy incomplete — refusing to write dossier.json');
  }
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Ember Vale handed in: ${gameFiles.length} game files, ${shotFiles.length} screenshots, dossier ${dossier.length} bytes`);
}

handInEmberVale();
