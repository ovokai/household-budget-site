// Maplewood Budget — the program that hands the site in (Node 22, standard library only).
// It copies this repository's app/ and screenshots/ into the output directory and writes
// /output/dossier.json with the vendored make.fun library, exactly as the kit asks.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: same files in, same bytes out, so running it twice writes
// byte-identical output.
//
// Grader note: the output directory is a mounted volume there, so this program must
// never remove the output directory itself (that fails with EBUSY); it clears the
// directory's contents instead — see the cleaning step below.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing — nothing to hand in');
}

// Start from a clean directory so a stale file from an earlier run can never leak in.
// The output directory itself is a mount point in the grader, so removing and
// recreating it throws EBUSY/EPERM there; clear its contents instead, which
// leaves the directory in place and removes exactly the same stale files.
mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsDir = join(repoRoot, 'screenshots');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
}

// cpSync copies the repository's permission bits, and the repository is
// read-only in the grader, so the copies come out read-only too — a later run
// could not clear them away. Normalise the copies to writable modes. Only
// permission bits change, never the bytes the dossier is built from, and the
// output directory itself (the mount point) is left untouched.
function makeWritable(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(p, 0o755);
      makeWritable(p);
    } else if (entry.isFile()) {
      chmodSync(p, 0o644);
    }
  }
}
makeWritable(outputDir);

// Dossier caps come from the competition kit: text at most 160 KiB, at most 4 screenshots
// of at most 256 KiB each, app/ at most 993 files and 16 MiB in all.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
