/**
 * @file scripts/export/world-bake/failed-manifest.mjs
 * Structured per-item failure manifest for resilient resumable catalog baking.
 *
 * Writes/reconciles `<outDir>/failed_manifest.json` so failed assets are isolated
 * without aborting independent assets, reconciled automatically on `--resume`,
 * and classified into actionable failure kinds and ownership lanes.
 */

import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_FAILED_MANIFEST_FILENAME = 'failed_manifest.json';

const CLOUD_OWNED_CATEGORIES = new Set(['creature', 'fauna', 'pet', 'garment']);
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function sortedRecord(map) {
  return Object.fromEntries([...map.entries()].sort(([a], [b]) => compare(a, b)));
}

/**
 * Classifies an export/bake error string into a structured failureKind, rawKey,
 * and ownershipLane without ever waiving matte_voxel or mapping matte to stone.
 */
export function classifyBakeError(errorMessage, category = 'unknown') {
  const msg = String(errorMessage ?? '');
  const isCloudCategory = CLOUD_OWNED_CATEGORIES.has(category);
  const assetLane = isCloudCategory ? 'cloud_creature_garment' : 'local_asset_fix';

  // Parse `[semantic-materials] <id>: <where>: <reason> "<rawKey>" (<count> voxels)`
  const semMatch = /(forbidden fallback|missing or undeclared key|baked fluid placeholder)\s+("([^"]*)"|null)/i.exec(msg);
  if (semMatch) {
    const kindText = semMatch[1].toLowerCase();
    const rawKey = semMatch[2] === 'null' ? null : semMatch[3];
    if (kindText === 'forbidden fallback') {
      if (rawKey === 'matte_voxel' || rawKey === 'matte') {
        return { failureKind: 'forbidden_matte_voxel', rawKey, ownershipLane: assetLane };
      }
      return { failureKind: 'forbidden_unknown_solid', rawKey, ownershipLane: assetLane };
    }
    if (kindText === 'missing or undeclared key') {
      if (rawKey === 'matte') {
        return { failureKind: 'asset_declared_matte', rawKey, ownershipLane: assetLane };
      }
      if (rawKey === null || rawKey === '') {
        return { failureKind: 'missing_material_keys', rawKey: null, ownershipLane: assetLane };
      }
      return { failureKind: 'undeclared_material_key', rawKey, ownershipLane: assetLane };
    }
    if (kindText === 'baked fluid placeholder') {
      return { failureKind: 'baked_fluid_placeholder', rawKey, ownershipLane: assetLane };
    }
  }

  if (/expected packed cells and a materialKeys array/i.test(msg)) {
    return { failureKind: 'missing_material_keys', rawKey: null, ownershipLane: assetLane };
  }
  if (/mergeCapturedGrids exceeded/i.test(msg) || /merge_stage/i.test(msg)) {
    return { failureKind: 'merge_stage_fallback', rawKey: null, ownershipLane: 'pipeline_fix' };
  }
  if (/Missing required LOD0|no VoxelCraftGrid captured/i.test(msg)) {
    return { failureKind: 'no_captured_grid', rawKey: null, ownershipLane: assetLane };
  }
  if (/requires (?:strict material coverage|a dry)/i.test(msg) || /LOD\d+ is missing, mismatched/i.test(msg)) {
    return { failureKind: 'habitat_policy_failed', rawKey: null, ownershipLane: assetLane };
  }
  return { failureKind: 'export_error', rawKey: null, ownershipLane: assetLane };
}

export function loadFailedManifest(outDir, filename = DEFAULT_FAILED_MANIFEST_FILENAME) {
  const fullPath = path.join(outDir, filename);
  if (!fs.existsSync(fullPath)) {
    return { exists: false, path: fullPath, entries: {} };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const entries = raw?.entries && typeof raw.entries === 'object' && !Array.isArray(raw.entries)
      ? { ...raw.entries }
      : {};
    return { exists: true, path: fullPath, entries };
  } catch {
    return { exists: true, path: fullPath, entries: {} };
  }
}

export function summarizeFailedEntries(entriesObj) {
  const byFailureKind = new Map();
  const byOwnershipLane = new Map();
  const byPack = new Map();
  const byCategory = new Map();
  const rows = Object.values(entriesObj);
  for (const row of rows) {
    const fk = row.failureKind || 'export_error';
    const lane = row.ownershipLane || 'local_asset_fix';
    const pack = row.packId || 'unknown';
    const cat = row.category || 'unknown';
    byFailureKind.set(fk, (byFailureKind.get(fk) ?? 0) + 1);
    byOwnershipLane.set(lane, (byOwnershipLane.get(lane) ?? 0) + 1);
    byPack.set(pack, (byPack.get(pack) ?? 0) + 1);
    byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
  }
  return {
    totalFailed: rows.length,
    byFailureKind: sortedRecord(byFailureKind),
    byOwnershipLane: sortedRecord(byOwnershipLane),
    byCategory: sortedRecord(byCategory),
    byPack: sortedRecord(byPack),
  };
}

export function reconcileFailedManifest({
  priorEntries = {},
  succeededIds = [],
  skippedIds = [],
  prunedIds = [],
  failedItems = [],
  nowIso = new Date().toISOString(),
} = {}) {
  const next = { ...priorEntries };
  for (const id of succeededIds) delete next[id];
  for (const id of skippedIds) delete next[id];
  for (const id of prunedIds) delete next[id];

  for (const item of failedItems) {
    if (!item?.id) continue;
    const classified = item.failureKind
      ? {
          failureKind: item.failureKind,
          rawKey: item.rawKey ?? null,
          ownershipLane: item.ownershipLane ?? classifyBakeError(item.error, item.category).ownershipLane,
        }
      : classifyBakeError(item.error, item.category);
    next[item.id] = {
      id: item.id,
      packId: item.packId || 'unknown',
      category: item.category || 'unknown',
      route: item.route || 'world_glb',
      failureKind: classified.failureKind,
      rawKey: classified.rawKey,
      ownershipLane: classified.ownershipLane,
      error: String(item.error ?? 'Unknown bake failure'),
      ...(item.geometryKey ? { geometryKey: item.geometryKey } : {}),
      updatedAt: nowIso,
    };
  }

  const sortedEntries = Object.fromEntries(
    Object.entries(next).sort(([a], [b]) => compare(a, b)),
  );
  const summary = summarizeFailedEntries(sortedEntries);
  return {
    schemaVersion: 1,
    generatedAt: nowIso,
    totalFailed: summary.totalFailed,
    summary,
    entries: sortedEntries,
  };
}
