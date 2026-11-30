// Hand-in: stage the entry into the output folder, then let make.fun's library describe exactly what is
// there. Node 22 runs this file as is, with the standard library only.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader mounts the repository at /bot and writes to /output; the environment variable takes over
// everywhere else. Every run over one commit must leave the same bytes, so the three paths this program
// owns are wiped before they are copied again.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO = fileURLToPath(new URL('.', import.meta.url));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The scorer's caps, repeated here on purpose: the text cap decides how many bytes the dossier may hold,
// and the others are the refusals the gate would make on its own.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

// Wiping these first is what makes two hand-ins of one commit identical.
const OWNED = ['game', 'screenshots', 'dossier.json'];

// Count the regular files under a folder; the closing line reports this number.
function countFiles(folder: string): number {
  const queue = [folder];
  let total = 0;

  while (queue.length > 0) {
    const dir = queue.pop() as string;

    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) queue.push(path);
      else total += 1;
    }
  }

  return total;
}

// Copy one repository folder into the handout. screenshots/ is created even when the repository has none,
// because the dossier always describes the folder the gate expects.
function stage(name: string): void {
  const target = join(OUT, name);
  rmSync(target, { recursive: true, force: true });

  if (name === 'screenshots') mkdirSync(target, { recursive: true });

  const source = join(REPO, name);
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

mkdirSync(OUT, { recursive: true });
for (const name of OWNED) rmSync(join(OUT, name), { recursive: true, force: true });

stage('game');
stage('screenshots');

// Describe the destination, not the repository: that is the tree the scorer will read.
const dossier = buildDossier(OUT, LIMITS);
writeFileSync(join(OUT, 'dossier.json'), dossier);

const files = countFiles(join(OUT, 'game'));
console.log(`Sandcipher handed in to ${OUT}: ${files} game files, dossier ${dossier.length} bytes`);
