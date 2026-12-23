#!/usr/bin/env node
/**
 * @file scripts/engineering/sync-eye-sockets-and-declared-vs.mjs
 * Deterministic, idempotent engineering tool to synchronize:
 *   1. Pack `index.js` `_PHASE2_OVERRIDES` declared `vs` metadata against live runtime
 *      `handle.stats.voxelSizeMeters`.
 *   2. Stale Wave-7B/8A/9B creature `EYE_SOCKETS` metadata (`bounds`, `center`, `facing`,
 *      `voxelSize`) tightly against actual baked `eye_cornea` voxel clusters via
 *      `extractBakedCorneaClusters` + `reconcileEyeSocketsWithBakedCornea`.
 *
 * Mandatory Outlier Guardrail:
 *   Skips and logs (never blindly overwrites) any creature where
 *   `bakedCorneaClusterCount !== socketCount` or `bakedCorneaClusterCount === 0`.
 *
 * Usage:
 *   node scripts/engineering/sync-eye-sockets-and-declared-vs.mjs --check [--all] [--outliers-out <path>]
 *   node scripts/engineering/sync-eye-sockets-and-declared-vs.mjs --apply [--all] [--outliers-out <path>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureThreeRuntime } from './render-voxel-contact-sheet.mjs';
import {
  buildLightweightThreeGroupFromHandle,
  evaluateEyeParity,
} from './lib/qa-parity-gates.mjs';

const REPO_ROOT = process.cwd();
const DEFAULT_OUTLIERS_PATH =
  '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546/scratch/eye_sync_outliers.json';

const AXIS_DIR = Object.freeze({
  x: Object.freeze([1, 0, 0]),
  '-x': Object.freeze([-1, 0, 0]),
  y: Object.freeze([0, 1, 0]),
  '-y': Object.freeze([0, -1, 0]),
  z: Object.freeze([0, 0, 1]),
  '-z': Object.freeze([0, 0, -1]),
});

const CREATURE_CATEGORIES = new Set(['creature', 'fauna', 'pet', 'monster']);

function round6(n) {
  return Math.round(Number(n) * 1e6) / 1e6;
}

function snapFacingToAxis(facing) {
  if (!Array.isArray(facing) || facing.length !== 3) return 'z';
  const ax = Math.abs(facing[0]);
  const ay = Math.abs(facing[1]);
  const az = Math.abs(facing[2]);
  if (ax >= ay && ax >= az) return facing[0] < 0 ? '-x' : 'x';
  if (ay >= ax && ay >= az) return facing[1] < 0 ? '-y' : 'y';
  return facing[2] < 0 ? '-z' : 'z';
}

function parseCliArgs(argv) {
  const args = {
    apply: false,
    check: false,
    all: false,
    ids: null,
    outliersOut: DEFAULT_OUTLIERS_PATH,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--apply') args.apply = true;
    else if (tok === '--check') args.check = true;
    else if (tok === '--all') args.all = true;
    else if (tok === '--json') args.json = true;
    else if (tok === '--help' || tok === '-h') args.help = true;
    else if (tok === '--ids') args.ids = new Set(String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean));
    else if (tok === '--outliers-out') args.outliersOut = argv[++i] || DEFAULT_OUTLIERS_PATH;
    else throw new Error(`Unknown CLI argument: ${tok}`);
  }
  if (!args.apply && !args.check) args.check = true;
  return args;
}

/**
 * Parse a pack `index.js` to map entryId -> { modPath, indexPath } via `_PHASE2_OVERRIDES`.
 */
function parsePackIndexModuleMap(indexAbsPath) {
  const map = new Map();
  if (!indexAbsPath || !fs.existsSync(indexAbsPath)) return map;
  const src = fs.readFileSync(indexAbsPath, 'utf8');
  const dir = path.dirname(indexAbsPath);

  // Map import identifier -> resolved file path
  const importMap = new Map();
  const importRe = /import\s+\*\s+as\s+([A-Za-z0-9_$]+)\s+from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = importRe.exec(src))) {
    importMap.set(m[1], path.resolve(dir, m[2]));
  }

  // Match `_PHASE2_OVERRIDES` entries: `entryId: Object.freeze({ mod: _ident, ... })`
  const ovRe = /^\s*['"]?([a-z0-9_]+)['"]?\s*:\s*Object\.freeze\(\{([^\n]*?)\}\)/gm;
  while ((m = ovRe.exec(src))) {
    const entryId = m[1];
    const body = m[2];
    const modMatch = body.match(/\bmod\s*:\s*([A-Za-z0-9_$]+)/);
    if (modMatch && importMap.has(modMatch[1])) {
      map.set(entryId, {
        indexPath: indexAbsPath,
        modIdent: modMatch[1],
        modPath: importMap.get(modMatch[1]),
        isPhase2Override: true,
      });
    }
  }

  // Also map direct relative module imports (e.g. `fam_*.js` in creature_families_*)
  const relImportRe = /from\s+['"](\.\/[^'"]+\.js)['"]/g;
  while ((m = relImportRe.exec(src))) {
    const absMod = path.resolve(dir, m[1]);
    if (!fs.existsSync(absMod)) continue;
    const modSrc = fs.readFileSync(absMod, 'utf8');
    const idMatch =
      modSrc.match(/(?:export\s+)?const\s+(?:ASSET_ID|ITEM_ID|ENTRY_ID|entryId|ID)\s*=\s*['"]([a-z0-9_]+)['"]/) ||
      modSrc.match(/ASSET_ENTRY\s*=\s*(?:[A-Za-z0-9_$]+\s*\(\s*)?\{[\s\S]{0,1200}?\bid\s*:\s*['"]([a-z0-9_]+)['"]/) ||
      modSrc.match(/\bid\s*:\s*['"]((?:cfam_|c\d+_|mc_|pi_|l\d+_|mc\d+_|hero_|qst_)[a-z0-9_]+)['"]/);
    if (idMatch && !map.has(idMatch[1])) {
      map.set(idMatch[1], {
        indexPath: indexAbsPath,
        modIdent: null,
        modPath: absMod,
        isPhase2Override: false,
      });
    }
  }
  return map;
}

/**
 * Locate the exact character span of `export const EYE_SOCKETS = Object.freeze([...]);`
 * or `export const EYE_SOCKETS = [...];` using comment- and string-aware delimiter matching.
 */
function findEyeSocketsExportSpan(src) {
  const re = /export\s+const\s+EYE_SOCKETS\s*=\s*(Object\.freeze\s*\(\s*\[|\[)/g;
  const match = re.exec(src);
  if (!match) return null;

  const start = match.index;
  const hasFreeze = match[1].startsWith('Object.freeze');
  const openPos = match.index + match[0].length - 1; // points at '['

  let depthBracket = 0;
  let depthParen = hasFreeze ? 1 : 0;
  let inStr = null;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = openPos; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      continue;
    }

    if (ch === '[') depthBracket += 1;
    else if (ch === ']') {
      depthBracket -= 1;
      if (!hasFreeze && depthBracket === 0) {
        let end = i + 1;
        if (src[end] === ';') end += 1;
        return { start, end, hasFreeze };
      }
    } else if (hasFreeze && depthBracket === 0) {
      if (ch === '(') depthParen += 1;
      else if (ch === ')') {
        depthParen -= 1;
        if (depthParen === 0) {
          let end = i + 1;
          if (src[end] === ';') end += 1;
          return { start, end, hasFreeze };
        }
      }
    }
  }
  return null;
}

/**
 * Patch `_PHASE2_OVERRIDES` entry in a pack `index.js` so its `vs` matches `runtimeVs`.
 */
function patchPackIndexVs(indexPath, entryId, runtimeVs) {
  const src = fs.readFileSync(indexPath, 'utf8');
  const escaped = entryId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const lineRe = new RegExp(
    `(^\\s*['"]?${escaped}['"]?\\s*:\\s*Object\\.freeze\\(\\{)([^\\n]*?)(\\}\\)\\s*,?)`,
    'm'
  );
  const match = src.match(lineRe);
  if (!match) {
    // Fallback for JSON-table pack specs (e.g. `{"idx":...,"id":"...","vs":0.025,...}`)
    const jsonLineRe = new RegExp(
      `("id"\\s*:\\s*"${escaped}"[^\\n]*?"vs"\\s*:\\s*)([0-9]+(?:\\.[0-9]+)?)`,
      'm'
    );
    const jm = src.match(jsonLineRe);
    if (!jm) return { changed: false, reason: 'override_line_not_found' };
    if (Math.abs(Number(jm[2]) - runtimeVs) <= 1e-6) return { changed: false, reason: 'already_synced' };
    const nextSrc = src.replace(jsonLineRe, `$1${runtimeVs}`);
    fs.writeFileSync(indexPath, nextSrc, 'utf8');
    return { changed: true };
  }

  const prefix = match[1];
  const body = match[2];
  const suffix = match[3];
  let nextBody;
  if (/\bvs\s*:\s*[0-9]+(?:\.[0-9]+)?/.test(body)) {
    nextBody = body.replace(/\bvs\s*:\s*[0-9]+(?:\.[0-9]+)?/, `vs: ${runtimeVs}`);
  } else if (/\bcreature\s*:\s*true\s*,/.test(body)) {
    nextBody = body.replace(/(\bcreature\s*:\s*true\s*,)/, `$1 vs: ${runtimeVs},`);
  } else if (/\bmod\s*:\s*[A-Za-z0-9_$]+\s*,/.test(body)) {
    nextBody = body.replace(/(\bmod\s*:\s*[A-Za-z0-9_$]+\s*,)/, `$1 vs: ${runtimeVs},`);
  } else {
    nextBody = ` vs: ${runtimeVs},${body}`;
  }

  if (nextBody === body) return { changed: false, reason: 'already_synced' };
  const nextSrc = src.replace(lineRe, `${prefix}${nextBody}${suffix}`);
  fs.writeFileSync(indexPath, nextSrc, 'utf8');
  return { changed: true };
}

/**
 * Normalize raw `EYE_SOCKETS` entries for `reconcileEyeSocketsWithBakedCornea`.
 */
function normalizeRawSocketsForReconcile(rawSockets, runtimeVs) {
  return rawSockets
    .filter((s) => s && typeof s === 'object')
    .map((s) => {
      const vs = Number.isFinite(s.voxelSize) && s.voxelSize > 0 ? Number(s.voxelSize) : runtimeVs;
      const axis = typeof s.axis === 'string' && AXIS_DIR[s.axis] ? s.axis : snapFacingToAxis(s.facing);
      const center = Array.isArray(s.center) && s.center.length === 3
        ? [Number(s.center[0]), Number(s.center[1]), Number(s.center[2])]
        : [0, 0, 0];
      const bounds =
        s.bounds && Array.isArray(s.bounds.min) && Array.isArray(s.bounds.max)
          ? {
              min: [Number(s.bounds.min[0]), Number(s.bounds.min[1]), Number(s.bounds.min[2])],
              max: [Number(s.bounds.max[0]), Number(s.bounds.max[1]), Number(s.bounds.max[2])],
            }
          : {
              min: [center[0] - vs, center[1] - vs, center[2] - vs],
              max: [center[0] + vs, center[1] + vs, center[2] + vs],
            };
      return {
        ...s,
        side: s.side || (center[0] < 0 ? 'L' : 'R'),
        bone: s.bone || 'head',
        axis,
        center,
        bounds,
        voxelSize: vs,
      };
    });
}

function collectExplicitCorneaMeshes(threeRoot) {
  const out = [];
  if (!threeRoot) return out;
  threeRoot.updateMatrixWorld?.(true);
  threeRoot.traverse?.((node) => {
    if (!node?.isMesh) return;
    const mk = String(node.userData?.materialKey || node.material?.name || '').toLowerCase();
    if (mk === 'eye_cornea') out.push(node);
  });
  return out;
}

function formatSocketObject(origSocket, reconciledGeometry, runtimeVs) {
  const base = {};
  for (const [k, v] of Object.entries(origSocket || {})) {
    if (k === 'axis' || k === 'reconciledFromBaked') continue;
    base[k] = v;
  }
  const axis = reconciledGeometry.axis || snapFacingToAxis(reconciledGeometry.facing);
  const facing =
    typeof reconciledGeometry.axis === 'string' && AXIS_DIR[reconciledGeometry.axis]
      ? [...AXIS_DIR[reconciledGeometry.axis]]
      : Array.isArray(reconciledGeometry.facing) && reconciledGeometry.facing.length === 3
        ? reconciledGeometry.facing.map(round6)
        : [...(AXIS_DIR[axis] || [0, 0, 1])];
  const bMin = reconciledGeometry.bounds.min.map(round6);
  const bMax = reconciledGeometry.bounds.max.map(round6);
  const center = reconciledGeometry.center.map(round6);

  const ordered = {
    side: base.side ?? (center[0] < 0 ? 'L' : 'R'),
    bone: base.bone ?? 'head',
    bounds: {
      min: bMin,
      max: bMax,
    },
    center,
    facing,
    voxelSize: round6(runtimeVs),
  };
  for (const [k, v] of Object.entries(base)) {
    if (k in ordered) continue;
    ordered[k] = v;
  }
  return ordered;
}

function renderEyeSocketsExportCode(sockets) {
  const body = JSON.stringify(sockets, null, 2);
  return `export const EYE_SOCKETS = Object.freeze(${body});`;
}

function patchEyeSocketsInSource(modPath, reconciledSockets) {
  const src = fs.readFileSync(modPath, 'utf8');
  const span = findEyeSocketsExportSpan(src);
  if (!span) return { changed: false, reason: 'eye_sockets_export_not_found' };
  const replacement = renderEyeSocketsExportCode(reconciledSockets);
  const current = src.slice(span.start, span.end);
  if (current === replacement) return { changed: false, reason: 'already_synced' };
  const nextSrc = `${src.slice(0, span.start)}${replacement}${src.slice(span.end)}`;
  fs.writeFileSync(modPath, nextSrc, 'utf8');
  return { changed: true };
}

function collectEyeIssues(eyeParity) {
  const issues = [];
  if (!eyeParity?.applicable) return issues;
  if (eyeParity.vsMismatch) issues.push('eye_socket_vs_mismatch');
  if (eyeParity.maxCenterDriftVoxels > 1.5) issues.push('eye_socket_center_drift');
  if (eyeParity.maxShutterOverhangVoxels > 1.05) issues.push('eye_shutter_oversized');
  if (eyeParity.facingMismatch) issues.push('eye_socket_facing_mismatch');
  if (eyeParity.modVsRuntimeSocketDrift > 0.5) issues.push('eye_mod_vs_runtime_drift');
  return issues;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    console.log([
      'Deterministic EYE_SOCKETS & declaredVs/index.js vs sync tool',
      '  --check                  Audit mismatches without modifying files (default)',
      '  --apply                  Patch pack index.js `vs` and creature `EYE_SOCKETS` in place',
      '  --all                    Scan ALL catalog entries (default: all creatures/fauna/pets + _PHASE2_OVERRIDES)',
      '  --ids <id1,id2,...>      Restrict scan to specific entry IDs',
      '  --outliers-out <path>    Output path for skipped eye-sync outliers JSON',
      '  --json                   Print full JSON report',
    ].join('\n'));
    return;
  }

  await ensureThreeRuntime();
  const THREE = await import('three');
  const { packSources } = await import('../../src/core/asset_runtime/PackSources.js');
  const { loadAssetCatalog } = await import('./lib/asset-catalog.mjs');
  const {
    extractBakedCorneaClusters,
    reconcileEyeSocketsWithBakedCornea,
  } = await import('../../src/dev/showcase/Turn24ShowcaseExtensions.js');

  const records = packSources();
  const packRecordById = new Map();
  const entryModMap = new Map();
  for (const rec of records) {
    if (rec.enabled === false) continue;
    packRecordById.set(rec.packId, rec);
    const indexAbs = rec.resolvedUrl
      ? fileURLToPath(rec.resolvedUrl)
      : path.resolve(REPO_ROOT, 'src/content/packs', rec.modulePath);
    const subMap = parsePackIndexModuleMap(indexAbs);
    for (const [eid, info] of subMap.entries()) {
      entryModMap.set(eid, info);
    }
  }

  const { descriptors } = await loadAssetCatalog();
  const targets = [];
  for (const pack of descriptors) {
    for (const entry of pack.entries || []) {
      if (!entry?.id) continue;
      if (args.ids && !args.ids.has(entry.id)) continue;
      const isCreature = CREATURE_CATEGORIES.has(entry.category) || Boolean(entry.eyeSockets?.length);
      const hasPhase2 = entryModMap.has(entry.id);
      if (!args.ids && !args.all && !isCreature && !hasPhase2) continue;
      targets.push({ packId: pack.packId, entry, isCreature });
    }
  }

  const vsMismatches = [];
  const vsPatched = [];
  const vsUnpatchable = [];
  const eyeMismatches = [];
  const eyePatched = [];
  const eyeUnpatchable = [];
  const outliers = [];
  const highDeltaSpotCheck = [];
  const modCache = new Map();

  for (const { packId, entry, isCreature } of targets) {
    const modInfo = entryModMap.get(entry.id) || null;
    const declaredVs =
      (Number.isFinite(entry.budget?.voxelSizeMeters) && entry.budget.voxelSizeMeters > 0
        ? Number(entry.budget.voxelSizeMeters)
        : null) ??
      (Number.isFinite(entry.voxelSizeMeters) && entry.voxelSizeMeters > 0
        ? Number(entry.voxelSizeMeters)
        : null) ??
      (Number.isFinite(entry.vs) && entry.vs > 0 ? Number(entry.vs) : null);

    // Fast skip for non-creatures if not `--all` and not explicitly requested
    if (!isCreature && !args.all && !args.ids) {
      // Still check vs mismatch for all `_PHASE2_OVERRIDES` entries!
      if (!modInfo) continue;
    }

    let handle = null;
    try {
      handle = await entry.buildVisual({ id: entry.id, lodLevel: 0 });
    } catch {
      continue;
    }
    if (!handle) continue;

    try {
      const runtimeVs = Number.isFinite(handle?.stats?.voxelSizeMeters) && handle.stats.voxelSizeMeters > 0
        ? Number(handle.stats.voxelSizeMeters)
        : null;

      // 1. Check declaredVs / index.js vs sync
      if (runtimeVs !== null && declaredVs !== null && Math.abs(runtimeVs - declaredVs) > 1e-5) {
        const rec = {
          id: entry.id,
          packId,
          category: entry.category,
          declaredVs,
          runtimeVs,
          indexPath: modInfo?.indexPath ? path.relative(REPO_ROOT, modInfo.indexPath) : null,
        };
        vsMismatches.push(rec);
        if (args.apply) {
          if (modInfo?.indexPath) {
            const res = patchPackIndexVs(modInfo.indexPath, entry.id, runtimeVs);
            if (res.changed) vsPatched.push(rec);
            else vsUnpatchable.push({ ...rec, reason: res.reason });
          } else {
            vsUnpatchable.push({ ...rec, reason: 'no_phase2_override_entry' });
          }
        }
      }

      // 2. Check EYE_SOCKETS parity on creatures / eye-bearing assets
      if (isCreature || Array.isArray(handle.eyeSockets) && handle.eyeSockets.length > 0) {
        let mod = null;
        if (modInfo?.modPath && fs.existsSync(modInfo.modPath)) {
          if (modCache.has(modInfo.modPath)) {
            mod = modCache.get(modInfo.modPath);
          } else {
            try {
              mod = await import(pathToFileURL(modInfo.modPath).href);
              modCache.set(modInfo.modPath, mod);
            } catch {
              mod = null;
            }
          }
        }

        const eyeParity = await evaluateEyeParity(handle, mod, entry, {
          mountLiveController: false,
        });
        const eyeIssues = collectEyeIssues(eyeParity);
        if (eyeIssues.length === 0) continue;

        const modRel = modInfo?.modPath ? path.relative(REPO_ROOT, modInfo.modPath) : null;
        const item = {
          id: entry.id,
          packId,
          category: entry.category,
          file: modRel,
          runtimeVs: eyeParity.runtimeVoxelSize,
          issues: eyeIssues,
          socketCount: eyeParity.socketCount,
          bakedCorneaClusterCount: eyeParity.bakedCorneaClusterCount,
          maxCenterDriftVoxels: eyeParity.maxCenterDriftVoxels,
          shutterOverhangRatio: eyeParity.shutterOverhangRatio,
          maxShutterOverhangVoxels: eyeParity.maxShutterOverhangVoxels,
          modVsRuntimeSocketDrift: eyeParity.modVsRuntimeSocketDrift,
        };

        // Mandatory Outlier Guardrail
        if (eyeParity.bakedCorneaClusterCount === 0) {
          outliers.push({ ...item, reason: 'no_baked_cornea_clusters' });
          continue;
        }
        if (eyeParity.bakedCorneaClusterCount !== eyeParity.socketCount) {
          outliers.push({ ...item, reason: 'baked_cornea_cluster_count_mismatch' });
          continue;
        }

        eyeMismatches.push(item);

        if (!modInfo?.modPath || !fs.existsSync(modInfo.modPath)) {
          eyeUnpatchable.push({ ...item, reason: 'module_file_not_found' });
          continue;
        }

        const origModSockets = Array.isArray(mod?.EYE_SOCKETS)
          ? mod.EYE_SOCKETS
          : (Array.isArray(handle.eyeSockets) ? handle.eyeSockets : []);
        const rtVs = eyeParity.runtimeVoxelSize || runtimeVs || 0.015;
        const onlyModDrift =
          eyeIssues.length === 1 &&
          eyeIssues[0] === 'eye_mod_vs_runtime_drift' &&
          Array.isArray(handle.eyeSockets) &&
          handle.eyeSockets.length === origModSockets.length;

        let reconciledFormatted = null;
        if (onlyModDrift) {
          // Runtime handle.eyeSockets already passes all baked cornea checks; sync mod.EYE_SOCKETS to it!
          reconciledFormatted = origModSockets.map((origS, idx) => {
            const rs = handle.eyeSockets[idx];
            const vs = Number.isFinite(rs?.voxelSize) && rs.voxelSize > 0 ? rs.voxelSize : rtVs;
            const c = Array.isArray(rs?.center) ? rs.center : origS.center;
            const b = rs?.bounds?.min && rs?.bounds?.max
              ? rs.bounds
              : { min: [c[0] - vs, c[1] - vs, c[2] - vs], max: [c[0] + vs, c[1] + vs, c[2] + vs] };
            return formatSocketObject(origS, {
              bounds: b,
              center: c,
              facing: rs?.facing || origS.facing,
              axis: snapFacingToAxis(rs?.facing || origS.facing),
            }, vs);
          });
        } else {
          const threeRoot = buildLightweightThreeGroupFromHandle(handle, THREE);
          const explicitNodes = collectExplicitCorneaMeshes(threeRoot);
          const clusters = extractBakedCorneaClusters(explicitNodes, rtVs);
          threeRoot?.userData?._qaCleanup?.();

          if (clusters.length !== origModSockets.length) {
            outliers.push({
              ...item,
              bakedCorneaClusterCount: clusters.length,
              reason: 'three_cornea_cluster_count_mismatch',
            });
            eyeMismatches.pop();
            continue;
          }

          const normalized = normalizeRawSocketsForReconcile(origModSockets, rtVs);
          const rec = reconcileEyeSocketsWithBakedCornea(normalized, clusters, rtVs);
          if (rec.matchedPairs.length !== origModSockets.length) {
            outliers.push({
              ...item,
              matchedPairs: rec.matchedPairs.length,
              reason: 'incomplete_socket_cluster_match',
            });
            eyeMismatches.pop();
            continue;
          }

          reconciledFormatted = origModSockets.map((origS, idx) => {
            const rs = rec.sockets[idx];
            return formatSocketObject(origS, rs, rtVs);
          });
        }

        if (eyeParity.shutterOverhangRatio > 10 || eyeParity.maxCenterDriftVoxels > 10) {
          highDeltaSpotCheck.push({
            ...item,
            note: 'Reconciled deterministically (exact cluster count match); recommend Helium PNG spot-check due to large initial delta.',
          });
        }

        if (args.apply && reconciledFormatted) {
          const res = patchEyeSocketsInSource(modInfo.modPath, reconciledFormatted);
          if (res.changed) eyePatched.push(item);
          else eyeUnpatchable.push({ ...item, reason: res.reason });
        }
      }
    } finally {
      try {
        handle?.dispose?.();
      } catch {
        // Ignore dispose errors
      }
    }
  }

  // Write outliers report
  if (args.outliersOut) {
    const outAbs = path.resolve(args.outliersOut);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(
      outAbs,
      JSON.stringify(
        {
          schemaVersion: 1,
          generatedAt: new Date().toISOString(),
          mode: args.apply ? 'apply' : 'check',
          scannedTargets: targets.length,
          skippedOutlierCount: outliers.length,
          skippedOutliers: outliers,
          highDeltaSpotCheckCount: highDeltaSpotCheck.length,
          highDeltaSpotCheck,
        },
        null,
        2
      ) + '\n',
      'utf8'
    );
  }

  const summary = {
    mode: args.apply ? 'apply' : 'check',
    scannedTargets: targets.length,
    vsMismatches: vsMismatches.length,
    vsPatched: vsPatched.length,
    vsUnpatchable: vsUnpatchable.length,
    eyeMismatches: eyeMismatches.length,
    eyePatched: eyePatched.length,
    eyeUnpatchable: eyeUnpatchable.length,
    skippedOutliers: outliers.length,
    highDeltaSpotCheck: highDeltaSpotCheck.length,
    outliersPath: args.outliersOut ? path.resolve(args.outliersOut) : null,
  };

  if (args.json) {
    console.log(JSON.stringify({ summary, vsMismatches, vsUnpatchable, eyeUnpatchable, outliers, highDeltaSpotCheck }, null, 2));
  } else {
    console.log('[sync-eye-sockets-and-declared-vs]', JSON.stringify(summary, null, 2));
    if (vsUnpatchable.length > 0) {
      console.log('Unpatchable vs mismatches:', vsUnpatchable.slice(0, 20));
    }
    if (eyeUnpatchable.length > 0) {
      console.log('Unpatchable eye mismatches:', eyeUnpatchable.slice(0, 20));
    }
  }

  if (args.check && (vsMismatches.length > 0 || eyeMismatches.length > 0)) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[sync-eye-sockets-and-declared-vs] ERROR:', err);
  process.exit(1);
});
