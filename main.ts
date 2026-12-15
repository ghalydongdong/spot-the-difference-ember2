// Spot the Difference — Ember Edition entrypoint (Node 22, stdlib only).
//
// The playable game lives in game/ as static files. When the grader runs this
// file, we stage that folder plus screenshots/ into the output directory and
// ask the vendored make.fun helper to summarise everything into dossier.json.
// Locally, MAKEFUN_OUTPUT_DIR can point somewhere writable instead of /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const projectDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Limits published by this competition's scorer. Passing them through lets
// buildDossier reject an oversized entry here, with a readable message,
// instead of failing silently during grading.
const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

function stage(sourceName: string): void {
  const source = join(projectDir, sourceName);
  const destination = join(outputDir, sourceName);
  mkdirSync(destination, { recursive: true });
  if (existsSync(source)) {
    cpSync(source, destination, { recursive: true });
  }
}

mkdirSync(outputDir, { recursive: true });
// game/ is required; screenshots/ is staged the same way so a missing folder
// surfaces as a clear dossier refusal rather than a copy error.
stage("game");
stage("screenshots");

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${error.message}`);
    console.error(
      "Check game/ and screenshots/ against the caps in this file, then re-run locally.",
    );
    process.exitCode = 1;
  } else {
    throw error;
  }
}
