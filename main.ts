// The Lantern Archive — hand-in program for the spot-the-difference bounty.
// Copies the static game and its screenshots beside this file into the
// output directory, then writes the dossier the judge reads.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const ENTRY_TITLE = "The Lantern Archive: Spot the Difference";
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps the sealed gate enforces; only the text cap shapes the dossier bytes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(folder: string): void {
  const source = join(repoRoot, folder);
  if (!existsSync(source)) {
    throw new Error(`missing ${folder}/ beside main.ts`);
  }
  cpSync(source, join(outputDir, folder), { recursive: true });
}

function handIn(): void {
  if (!existsSync(join(repoRoot, "game", "index.html"))) {
    throw new Error("game/index.html is missing — nothing playable to hand in");
  }
  mkdirSync(outputDir, { recursive: true });
  copyIntoOutput("game");
  copyIntoOutput("screenshots");
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(`${ENTRY_TITLE}: dossier.json written (${dossier.length} bytes)`);
}

handIn();
