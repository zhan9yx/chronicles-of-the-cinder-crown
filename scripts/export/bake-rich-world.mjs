#!/usr/bin/env node
// Compatibility entry point. World eligibility comes from the enabled catalog.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { bakeWorldCatalog } from './bake-world-catalog.mjs';
import { DEFAULT_REGISTRY_PATH } from './build-full-catalog-registry.mjs';
import { WORLD_GLB_ROUTE } from './world-bake/routes.mjs';

const filename = fileURLToPath(import.meta.url);
export const REPO_ROOT = path.resolve(path.dirname(filename), '../..');
export const DEFAULT_IDS_PATH = path.join(REPO_ROOT, 'godot/data/rich_world_bake_ids.json');
export const DEFAULT_OUT_DIR = path.join(REPO_ROOT, 'godot/assets/catalog');
export const DEFAULT_CHUNK_SIZE = 40;
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

export function loadAndVerifyRichWorldIds(idsFile, registryPath = DEFAULT_REGISTRY_PATH) {
  const registry = readJson(registryPath);
  const byId = new Map(registry.entries.map(row => [row.id, row]));
  let candidates = registry.entries.filter(row => row.worldBakeRoute === WORLD_GLB_ROUTE).map(row => row.id);
  if (idsFile && path.resolve(idsFile) !== DEFAULT_IDS_PATH) {
    const source = readJson(idsFile);
    candidates = source.ids ?? source.entries?.map(row => row.id);
    if (!Array.isArray(candidates)) throw new Error('Custom bake selection requires ids[] or entries[]');
  }
  const ids = [...new Set(candidates)].sort();
  const entries = ids.map(id => {
    const entry = byId.get(id);
    if (!entry) throw new Error(`Unknown registry ID: ${id}`);
    return entry;
  });
  return { entries, ids, registryCount: byId.size };
}

export function parseCliArgs(argv) {
  const { values } = parseArgs({ args: argv, options: {
    resume: { type: 'boolean' },
    'dry-run': { type: 'boolean' },
    force: { type: 'boolean' },
    'no-cache': { type: 'boolean' },
    'continue-on-error': { type: 'boolean' },
    'skip-cvox': { type: 'boolean' },
    quiet: { type: 'boolean' },
    limit: { type: 'string' },
    'chunk-size': { type: 'string' },
    'ids-file': { type: 'string' },
    out: { type: 'string', default: DEFAULT_OUT_DIR },
    variant: { type: 'string', default: 'v1' },
    'mesh-mode': { type: 'string', default: 'atlas' },
    help: { type: 'boolean', short: 'h' },
  } });
  if (!['v1', 'v2'].includes(values.variant)) throw new Error(`Invalid --variant: ${values.variant}`);
  if (!['atlas', 'vertex'].includes(values['mesh-mode'])) throw new Error(`Invalid --mesh-mode: ${values['mesh-mode']}`);
  return {
    outDir: values.out, idsFile: values['ids-file'], dryRun: values['dry-run'],
    force: values.force || values['no-cache'], continueOnError: values['continue-on-error'],
    skipCvox: values['skip-cvox'], quiet: values.quiet, help: values.help,
    limit: values.limit === undefined ? undefined : Number(values.limit),
    chunkSize: values['chunk-size'] === undefined ? DEFAULT_CHUNK_SIZE : Number(values['chunk-size']),
    variant: values.variant, meshMode: values['mesh-mode'],
  };
}

export async function runRichWorldBake(options = {}) {
  const ids = options.idsFile && path.resolve(options.idsFile) !== DEFAULT_IDS_PATH
    ? loadAndVerifyRichWorldIds(options.idsFile).ids : undefined;
  if (ids?.length === 0) throw new Error('Custom bake selection is empty');
  return bakeWorldCatalog({ ...options, ids });
}

if (process.argv[1] && path.resolve(process.argv[1]) === filename) {
  try {
    const options = parseCliArgs(process.argv.slice(2));
    if (options.help) {
      console.log('Usage: node scripts/export/bake-rich-world.mjs [--resume] [--dry-run] [--out <dir>] [--limit <n>]');
      console.log('The full world bake is available at scripts/export/bake-world-catalog.mjs.');
    } else {
      const { manifest, ...summary } = await runRichWorldBake(options);
      console.log(JSON.stringify(summary, null, 2));
      if (!summary.ok) process.exitCode = 1;
    }
  } catch (error) {
    console.error(`[bake-rich-world] ${error.message}`);
    process.exitCode = 1;
  }
}
