import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputRoot, { recursive: true });

for (const folder of ['game', 'screenshots']) {
  const source = join(repositoryRoot, folder);
  const target = join(outputRoot, folder);
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
}

const dossierPath = join(outputRoot, 'dossier.json');
rmSync(dossierPath, { force: true });

try {
  const dossier = buildDossier(outputRoot, caps);
  writeFileSync(dossierPath, dossier);
  console.log(`Tideheart handed in: ${dossier.length} dossier bytes.`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`main.ts could not build the dossier: ${message}`);
  process.exitCode = 1;
}
