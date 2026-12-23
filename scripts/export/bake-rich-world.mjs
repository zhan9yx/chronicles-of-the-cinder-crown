#!/usr/bin/env node
/**
 * @file scripts/export/bake-rich-world.mjs
 * Fast cross-platform (macOS + Windows) rich-world GLB baker for the curated
 * non-Delay-5 urban & wilderness catalog subset (`godot/data/rich_world_bake_ids.json`).
 *
 * Invokes `scripts/export/bake-catalog.mjs` in memory-bounded chunks with `--merge`
 * so existing baked catalog entries in `godot/assets/catalog/catalog_manifest.json`
 * are strictly preserved while enriching Capital & wilderness dressing in ~1-2 minutes.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_REGISTRY_PATH,
} from './build-full-catalog-registry.mjs';
import {
  bakeCatalogBundle,
} from './bake-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_IDS_PATH = path.join(REPO_ROOT, 'godot', 'data', 'rich_world_bake_ids.json');
export const DEFAULT_OUT_DIR = path.join(REPO_ROOT, 'godot', 'assets', 'catalog');
export const BAKE_CATALOG_SCRIPT = path.join(__dirname, 'bake-catalog.mjs');
export const DELAY5_BLOCKED_CATEGORIES = new Set([
  'flora',
  'weather_curtain',
  'biome_wonder',
  'garment',
  'vessel',
]);
export const DEFAULT_CHUNK_SIZE = 40;

function asciiCompare(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function parseCliArgs(argv) {
  const args = {
    idsFile: DEFAULT_IDS_PATH,
    outDir: DEFAULT_OUT_DIR,
    resume: false,
    dryRun: false,
    force: false,
    continueOnError: false,
    limit: null,
    chunkSize: DEFAULT_CHUNK_SIZE,
    variant: 'v1',
    meshMode: 'atlas',
    skipCvox: false,
    quiet: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--resume') {
      args.resume = true;
    } else if (tok === '--dry-run') {
      args.dryRun = true;
    } else if (tok === '--force' || tok === '--no-cache') {
      args.force = true;
    } else if (tok === '--continue-on-error') {
      args.continueOnError = true;
    } else if (tok === '--skip-cvox') {
      args.skipCvox = true;
    } else if (tok === '--quiet') {
      args.quiet = true;
    } else if (tok === '--limit') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val < 1) {
        throw new Error(`Invalid --limit value: ${argv[i]}`);
      }
      args.limit = Math.floor(val);
    } else if (tok === '--chunk-size') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val < 1) {
        throw new Error(`Invalid --chunk-size value: ${argv[i]}`);
      }
      args.chunkSize = Math.floor(val);
    } else if (tok === '--ids-file') {
      args.idsFile = path.resolve(argv[++i]);
    } else if (tok === '--out') {
      args.outDir = path.resolve(argv[++i]);
    } else if (tok === '--variant') {
      const v = argv[++i];
      if (v !== 'v1' && v !== 'v2') {
        throw new Error(`Invalid --variant "${v}" (expected "v1" or "v2")`);
      }
      args.variant = v;
    } else if (tok === '--mesh-mode') {
      const m = argv[++i];
      if (m !== 'atlas' && m !== 'vertex') {
        throw new Error(`Invalid --mesh-mode "${m}" (expected "atlas" or "vertex")`);
      }
      args.meshMode = m;
    } else if (tok === '--help' || tok === '-h') {
      console.log([
        'Usage: node scripts/export/bake-rich-world.mjs [options]',
        '  --resume             Skip already-baked unchanged catalog assets',
        '  --dry-run            Validate IDs and print bake plan without writing files',
        '  --limit <N>          Limit number of curated assets to process',
        '  --chunk-size <N>     Assets per bake-catalog worker invocation (default: 40)',
        '  --out <dir>          Output directory (default: godot/assets/catalog)',
        '  --ids-file <path>    Curated IDs JSON path (default: godot/data/rich_world_bake_ids.json)',
        '  --variant <v1|v2>    Asset style variant (default: v1)',
        '  --mesh-mode <mode>   Mesh export mode: atlas or vertex (default: atlas)',
        '  --skip-cvox          Skip .cvox sidecar emission',
        '  --continue-on-error  Continue remaining chunks if one asset fails',
        '  --force              Re-export even if cached',
        '  --quiet              Suppress progress logs',
      ].join('\n'));
      process.exit(0);
    } else {
      throw new Error(`Unknown CLI flag: ${tok}`);
    }
  }
  return args;
}

export function loadAndVerifyRichWorldIds(idsFilePath = DEFAULT_IDS_PATH, registryPath = DEFAULT_REGISTRY_PATH) {
  if (!fs.existsSync(idsFilePath)) {
    throw new Error(`Rich-world bake IDs file not found: ${idsFilePath}`);
  }
  if (!fs.existsSync(registryPath)) {
    throw new Error(`Full catalog registry not found: ${registryPath}`);
  }

  const rawDoc = JSON.parse(fs.readFileSync(idsFilePath, 'utf8'));
  const rawRegistry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const regEntries = Array.isArray(rawRegistry.entries)
    ? rawRegistry.entries
    : Object.values(rawRegistry.entries || rawRegistry.by_id || {});

  const regById = new Map();
  for (const entry of regEntries) {
    if (entry && typeof entry.id === 'string' && entry.id.length > 0) {
      regById.set(entry.id, entry);
    }
  }

  const candidateIds = Array.isArray(rawDoc.ids)
    ? rawDoc.ids
    : Array.isArray(rawDoc.entries)
      ? rawDoc.entries.map((e) => e?.id).filter(Boolean)
      : [];

  const deduped = [];
  const seen = new Set();
  const missingIds = [];
  const blockedDelay5Ids = [];

  for (const rawId of candidateIds) {
    const id = String(rawId || '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const regEntry = regById.get(id);
    if (!regEntry) {
      missingIds.push(id);
      continue;
    }
    if (DELAY5_BLOCKED_CATEGORIES.has(String(regEntry.category || '').toLowerCase())) {
      blockedDelay5Ids.push(id);
      continue;
    }
    deduped.push({
      id,
      category: String(regEntry.category || 'prop'),
      packId: String(regEntry.packId || ''),
    });
  }

  deduped.sort((a, b) => asciiCompare(a.id, b.id));
  if (missingIds.length > 0) {
    throw new Error(`Rich-world bake list contains ${missingIds.length} unknown registry IDs: ${missingIds.slice(0, 5).join(', ')}`);
  }
  if (blockedDelay5Ids.length > 0) {
    throw new Error(`Rich-world bake list contains ${blockedDelay5Ids.length} Delay-5 gated IDs: ${blockedDelay5Ids.slice(0, 5).join(', ')}`);
  }
  return {
    entries: deduped,
    ids: deduped.map((e) => e.id),
    registryCount: regById.size,
  };
}

export async function runRichWorldBake(opts) {
  const startedAt = Date.now();
  const verified = loadAndVerifyRichWorldIds(opts.idsFile);
  let selectedEntries = verified.entries;
  if (opts.limit !== null && opts.limit < selectedEntries.length) {
    selectedEntries = selectedEntries.slice(0, opts.limit);
  }
  const selectedIds = selectedEntries.map((e) => e.id);

  const alreadyBakedIds = [];
  const pendingIds = [];
  const categoryCounts = {};
  for (const item of selectedEntries) {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    const glbPath = path.join(opts.outDir, `${item.id}.glb`);
    const metaPath = path.join(opts.outDir, `${item.id}.meta.json`);
    if (fs.existsSync(glbPath) && fs.existsSync(metaPath)) {
      alreadyBakedIds.push(item.id);
    } else {
      pendingIds.push(item.id);
    }
  }

  const effectiveIds = opts.resume && !opts.force ? pendingIds : selectedIds;
  const totalChunks = effectiveIds.length > 0 ? Math.ceil(effectiveIds.length / opts.chunkSize) : 0;

  if (opts.dryRun) {
    const bakerDryRun = selectedIds.length > 0
      ? await bakeCatalogBundle({
          ids: selectedIds,
          outDir: opts.outDir,
          variant: opts.variant,
          meshMode: opts.meshMode,
          skipCvox: opts.skipCvox,
          resume: opts.resume,
          force: opts.force,
          dryRun: true,
          mergeManifest: true,
          chunkSize: opts.chunkSize,
          quiet: opts.quiet,
        })
      : { ok: true, totalAssets: 0, missingIds: [], failedCount: 0 };

    return {
      ok: Boolean(bakerDryRun.ok),
      dryRun: true,
      idsFile: path.relative(REPO_ROOT, opts.idsFile),
      outDir: path.relative(REPO_ROOT, opts.outDir),
      registryVerifiedCount: verified.registryCount,
      totalCuratedIds: verified.ids.length,
      selectedCount: selectedIds.length,
      alreadyBakedCount: alreadyBakedIds.length,
      pendingCount: pendingIds.length,
      effectiveBakeCount: effectiveIds.length,
      chunkSize: opts.chunkSize,
      totalChunks,
      categoryCounts,
      bakerResolvedCount: bakerDryRun.totalAssets,
      missingIds: bakerDryRun.missingIds || [],
      elapsedMs: Date.now() - startedAt,
    };
  }

  if (effectiveIds.length === 0) {
    return {
      ok: true,
      dryRun: false,
      resumed: opts.resume,
      idsFile: path.relative(REPO_ROOT, opts.idsFile),
      outDir: path.relative(REPO_ROOT, opts.outDir),
      selectedCount: selectedIds.length,
      alreadyBakedCount: alreadyBakedIds.length,
      exportedCount: 0,
      skippedCount: alreadyBakedIds.length,
      failedCount: 0,
      chunksExecuted: 0,
      elapsedMs: Date.now() - startedAt,
    };
  }

  let exportedCount = 0;
  let skippedCount = opts.resume && !opts.force ? alreadyBakedIds.length : 0;
  let failedCount = 0;
  const failedChunks = [];

  for (let offset = 0; offset < effectiveIds.length; offset += opts.chunkSize) {
    const chunkIndex = Math.floor(offset / opts.chunkSize) + 1;
    const chunkIds = effectiveIds.slice(offset, offset + opts.chunkSize);
    const cliArgs = [
      BAKE_CATALOG_SCRIPT,
      '--ids',
      chunkIds.join(','),
      '--out',
      opts.outDir,
      '--merge',
      '--variant',
      opts.variant,
      '--mesh-mode',
      opts.meshMode,
    ];
    if (opts.resume) cliArgs.push('--resume');
    if (opts.force) cliArgs.push('--force');
    if (opts.skipCvox) cliArgs.push('--skip-cvox');
    if (opts.continueOnError) cliArgs.push('--continue-on-error');
    if (opts.quiet) cliArgs.push('--quiet');

    if (!opts.quiet) {
      console.error(`[bake-rich-world] chunk ${chunkIndex}/${totalChunks} (${chunkIds.length} assets)...`);
    }

    const child = spawnSync(process.execPath, cliArgs, {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'inherit'],
    });

    if (child.error) {
      throw child.error;
    }

    let parsed = null;
    const stdoutTrim = String(child.stdout || '').trim();
    if (stdoutTrim) {
      try {
        parsed = JSON.parse(stdoutTrim);
      } catch {
        parsed = null;
      }
    }

    if (parsed) {
      exportedCount += Number(parsed.exportedCount || 0);
      skippedCount += Number(parsed.skippedCount || 0);
      failedCount += Number(parsed.failedCount || 0);
    }

    if (child.status !== 0) {
      failedChunks.push({ chunkIndex, status: child.status, ids: chunkIds });
      if (!opts.continueOnError) {
        throw new Error(`bake-catalog.mjs failed in chunk ${chunkIndex}/${totalChunks} with exit code ${child.status}`);
      }
    }
  }

  return {
    ok: failedChunks.length === 0 && failedCount === 0,
    dryRun: false,
    resumed: opts.resume,
    idsFile: path.relative(REPO_ROOT, opts.idsFile),
    outDir: path.relative(REPO_ROOT, opts.outDir),
    selectedCount: selectedIds.length,
    exportedCount,
    skippedCount,
    failedCount,
    chunksExecuted: totalChunks,
    ...(failedChunks.length > 0 ? { failedChunks } : {}),
    elapsedMs: Date.now() - startedAt,
  };
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const summary = await runRichWorldBake(args);
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error('[bake-rich-world] Fatal:', err?.message || err);
    process.exitCode = 1;
  });
}
