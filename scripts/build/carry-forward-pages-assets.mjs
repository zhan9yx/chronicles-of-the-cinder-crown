#!/usr/bin/env node
/**
 * @file scripts/build/carry-forward-pages-assets.mjs
 * Keeps the previous GitHub Pages deploys' hashed `assets/*` next to a fresh
 * `dist-pages/` so tabs opened before a redeploy can still lazy-load their packs.
 *
 * Every `build:pages` renames ~40% of the content-hashed chunks. Without this
 * step an open `asset-viewer.html` fails each unloaded pack with
 * `Failed to fetch dynamically imported module` (`素材包未加载 …`).
 * `src/dev/showcase/StaleDeployRecovery.js` reloads such tabs; this script makes
 * the reload unnecessary for the last few deploys.
 *
 * Usage (run after `npm run build:pages`, before publishing):
 *   node scripts/build/carry-forward-pages-assets.mjs --previous <checked-out gh-pages dir> [--out dist-pages] [--keep 2]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GENERATIONS_FILE = '.deploy-generations.json';

function readGenerations(assetsDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(assetsDir, GENERATIONS_FILE), 'utf8'));
  } catch {
    return null;
  }
}

/**
 * @param {{ previousDir: string, outDir: string, keep?: number }} options
 * @returns {{ generation: number, carried: string[], dropped: string[] }}
 */
export function carryForwardPagesAssets({ previousDir, outDir, keep = 2 }) {
  const prevAssets = path.join(previousDir, 'assets');
  const outAssets = path.join(outDir, 'assets');
  if (!fs.existsSync(outAssets)) throw Error('Missing build output ' + outAssets);
  const prevFiles = fs.existsSync(prevAssets)
    ? fs.readdirSync(prevAssets).filter((f) => f !== GENERATIONS_FILE)
    : [];
  // Deploys made before this script existed count as one generation.
  const prevGens = readGenerations(prevAssets)?.files ?? Object.fromEntries(prevFiles.map((f) => [f, 0]));
  const generation = Math.max(0, ...Object.values(prevGens)) + 1;

  const files = {};
  for (const f of fs.readdirSync(outAssets)) if (f !== GENERATIONS_FILE) files[f] = generation;
  const carried = [];
  const dropped = [];
  for (const f of prevFiles) {
    if (Object.hasOwn(files, f)) continue;
    const gen = prevGens[f] ?? 0;
    if (generation - gen > keep) {
      dropped.push(f);
      continue;
    }
    fs.copyFileSync(path.join(prevAssets, f), path.join(outAssets, f));
    files[f] = gen;
    carried.push(f);
  }
  fs.writeFileSync(path.join(outAssets, GENERATIONS_FILE), JSON.stringify({ generation, keep, files }, null, 0) + '\n');
  return { generation, carried, dropped };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (name, fallback) => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] : fallback;
  };
  const previousDir = arg('--previous');
  if (!previousDir) {
    console.error('Usage: carry-forward-pages-assets.mjs --previous <gh-pages dir> [--out dist-pages] [--keep 2]');
    process.exit(2);
  }
  const { generation, carried, dropped } = carryForwardPagesAssets({
    previousDir: path.resolve(previousDir),
    outDir: path.resolve(arg('--out', 'dist-pages')),
    keep: Number(arg('--keep', 2)),
  });
  console.log(`[carry-forward] generation ${generation}: carried ${carried.length}, dropped ${dropped.length}`);
}
