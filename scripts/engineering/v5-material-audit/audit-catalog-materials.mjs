#!/usr/bin/env node
/**
 * @file scripts/engineering/v5-material-audit/audit-catalog-materials.mjs
 * V5-05 Full-Catalog Material & Bake Forensic Pre-Scanner.
 *
 * Scans all catalog entries (3,092 total / 2,849 world_glb) deterministically,
 * auditing raw captured grids, PartGraph normalization, and merged grids to
 * classify every material failure into exact root-cause buckets:
 *   1. asset_declared_matte  - asset explicitly declares "matte" or "matte_voxel" in source
 *   2. missing_material_keys - mesh/grid omitted materialKeys metadata or left default slot 1 unset
 *   3. merge_stage_fallback  - fallback introduced during capture/bake merge stage
 * plus undeclared_material_key, forbidden_unknown_solid, baked_fluid_placeholder,
 * no_captured_grid, empty_grid, and build_error.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { registerThreeShim } from '../../export/lib/three-shim-loader.mjs';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../../export/lib/semantic-materials.mjs';
import { captureParts } from '../../export/lib/part-capture.mjs';
import { mergeCapturedGrids } from '../../export/export-assets.mjs';
import { DEFAULT_REGISTRY_PATH } from '../../export/build-full-catalog-registry.mjs';
import { loadHabitatProfiles } from '../../export/world-bake/habitat-policy.mjs';
import {
  WORLD_GLB_ROUTE,
  readLandformRecipes,
  readQualityFindings,
  worldBakeRoute,
} from '../../export/world-bake/routes.mjs';
import { inspectBuiltGrid } from '../../../src/core/VoxelCraftKernel.js';
import { inspectCraftBuild } from '../../../src/core/VoxelV3SurfaceCraft.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../..');

export const FAILURE_KINDS = Object.freeze({
  ASSET_DECLARED_MATTE: 'asset_declared_matte',
  MISSING_MATERIAL_KEYS: 'missing_material_keys',
  MERGE_STAGE_FALLBACK: 'merge_stage_fallback',
  UNDECLARED_MATERIAL_KEY: 'undeclared_material_key',
  FORBIDDEN_UNKNOWN_SOLID: 'forbidden_unknown_solid',
  BAKED_FLUID_PLACEHOLDER: 'baked_fluid_placeholder',
  NO_CAPTURED_GRID: 'no_captured_grid',
  EMPTY_GRID: 'empty_grid',
  BUILD_ERROR: 'build_error',
});

export const OWNERSHIP_LANES = Object.freeze({
  PIPELINE_FIX: 'pipeline_fix',
  CLOUD_CREATURE_GARMENT: 'cloud_creature_garment',
  LOCAL_ASSET_FIX: 'local_asset_fix',
});

export const CLOUD_OWNED_CATEGORIES = Object.freeze(new Set([
  'creature',
  'fauna',
  'pet',
  'garment',
]));

const EXPLICIT_MATTE_RE = /['"`]matte(?:_voxel)?['"`]/;
const EXPLICIT_MATTE_LITERAL_RE = /['"`]matte['"`]/;
const EXPLICIT_MATTE_VOXEL_RE = /['"`]matte_voxel['"`]/;
const HEAVY_PACK_PREFIXES = ['pack_megacity_', 'pack_c9_grand_', 'pack_c1_buildings_'];
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function sortedObject(map) {
  return Object.fromEntries([...map.entries()].sort(([a], [b]) => compare(a, b)));
}

export function classifyOwnershipLane(category, failureKind) {
  if (failureKind === FAILURE_KINDS.MERGE_STAGE_FALLBACK) {
    return OWNERSHIP_LANES.PIPELINE_FIX;
  }
  if (CLOUD_OWNED_CATEGORIES.has(category)) {
    return OWNERSHIP_LANES.CLOUD_CREATURE_GARMENT;
  }
  return OWNERSHIP_LANES.LOCAL_ASSET_FIX;
}

/**
 * Counts occupied voxels per local matId (0..255) on a raw or merged grid.
 */
export function scanGridMatIds(grid) {
  const cells = grid?.packedCells ?? grid?.cells;
  if (!(cells instanceof Uint32Array || Array.isArray(cells))) {
    return {
      validCells: false,
      totalOccupied: 0,
      hasMaterialKeysArray: Array.isArray(grid?.materialKeys),
      materialKeysLength: Array.isArray(grid?.materialKeys) ? grid.materialKeys.length : 0,
      countsByMatId: new Map(),
    };
  }
  const counts = new Uint32Array(256);
  let totalOccupied = 0;
  for (let i = 0; i < cells.length; i += 1) {
    const val = cells[i];
    if (val === 0) continue;
    totalOccupied += 1;
    counts[(val >>> 24) & 0xff] += 1;
  }
  const countsByMatId = new Map();
  for (let id = 0; id < 256; id += 1) {
    if (counts[id] > 0) countsByMatId.set(id, counts[id]);
  }
  return {
    validCells: true,
    totalOccupied,
    hasMaterialKeysArray: Array.isArray(grid?.materialKeys),
    materialKeysLength: Array.isArray(grid?.materialKeys) ? grid.materialKeys.length : 0,
    countsByMatId,
  };
}

/**
 * Parses a JS stack trace to find the most specific live runtime source frame
 * under `src/content/packs/` (preferring non-wrapper asset modules over phase2Wire.js).
 */
export function extractCallerSourceFromStack(stackStr, repoRoot = REPO_ROOT) {
  if (typeof stackStr !== 'string') return null;
  const lines = stackStr.split('\n');
  let fallbackPackFrame = null;
  const packPrefix = 'src/content/packs/';
  for (const line of lines) {
    const match = /(?:file:\/\/)?(\/[^\s):]+\.(?:m?js)):(\d+):\d+/.exec(line);
    if (!match) continue;
    let absFile = match[1];
    try { absFile = decodeURIComponent(absFile); } catch { /* keep raw */ }
    const rel = path.relative(repoRoot, absFile).split(path.sep).join('/');
    if (!rel.startsWith(packPrefix)) continue;
    const lineNo = Number(match[2]) || 0;
    const base = path.basename(rel);
    if (base === 'phase2Wire.js' || base === 'index.js') {
      if (!fallbackPackFrame) fallbackPackFrame = { modulePath: rel, absPath: absFile, lineNo };
      continue;
    }
    return { modulePath: rel, absPath: absFile, lineNo };
  }
  return fallbackPackFrame;
}

/**
 * Extracts a focused source window around a runtime caller line to avoid false
 * matches from unrelated assets in multi-entry pack files.
 */
function extractSourceWindow(fileText, lineNo) {
  if (typeof fileText !== 'string') return '';
  if (!Number.isInteger(lineNo) || lineNo <= 0) return fileText;
  const lines = fileText.split('\n');
  // Small single-asset files can be inspected whole.
  if (lines.length <= 650) return fileText;
  // Walk backwards from lineNo to find the enclosing function declaration (up to 450 lines).
  let start = Math.max(0, lineNo - 450);
  for (let i = Math.min(lines.length - 1, lineNo - 1); i >= start; i -= 1) {
    if (/^(?:export\s+)?function\s+/.test(lines[i])) {
      start = i;
      break;
    }
  }
  const end = Math.min(lines.length, lineNo + 40);
  return lines.slice(start, end).join('\n');
}

/**
 * Pure forensic classifier for a single asset's captured grids, PartGraph, and merged grid.
 * Distinguishes:
 *   - asset_declared_matte
 *   - missing_material_keys
 *   - merge_stage_fallback
 * plus undeclared_material_key, forbidden_unknown_solid, baked_fluid_placeholder,
 * no_captured_grid, and empty_grid.
 */
export function classifyGridMaterialFailures({
  entryId,
  packId,
  category = 'unknown',
  route = WORLD_GLB_ROUTE,
  modulePath = '',
  sourceText = '',
  capturedGrids = [],
  partGraph = null,
  mergedGrid = null,
  habitatRound = null,
  semTable = loadSemanticMaterialTable(),
}) {
  const failures = [];
  const defaultExplicitMatte = typeof sourceText === 'string' && EXPLICIT_MATTE_RE.test(sourceText);

  if (!Array.isArray(capturedGrids) || capturedGrids.length === 0) {
    const failureKind = FAILURE_KINDS.NO_CAPTURED_GRID;
    failures.push({
      entryId,
      packId,
      category,
      module: modulePath,
      part: 'root',
      rawKey: null,
      voxelCount: 0,
      route,
      failureKind,
      ownershipLane: classifyOwnershipLane(category, failureKind),
      stage: 'capture',
      reason: 'no_voxel_grid_captured',
      habitatRound,
    });
    return { failures, totalOccupiedVoxels: 0, rawFailureCount: 1, mergeStageFailureCount: 0 };
  }

  let totalOccupiedVoxels = 0;
  const rawBadKeysByKey = new Map();

  for (let idx = 0; idx < capturedGrids.length; idx += 1) {
    const cap = capturedGrids[idx];
    const part = String(cap?.partName || (idx === 0 ? 'root' : `part_${idx}`));
    const partModule = cap?.callerModule || modulePath;
    const partSourceText = typeof cap?.callerSourceText === 'string' ? cap.callerSourceText : sourceText;
    const hasExplicitMatteLiteral = typeof partSourceText === 'string' && EXPLICIT_MATTE_LITERAL_RE.test(partSourceText);
    const hasExplicitMatteVoxelLiteral = typeof partSourceText === 'string' && EXPLICIT_MATTE_VOXEL_RE.test(partSourceText);
    const hasExplicitMatteInSource = hasExplicitMatteLiteral || hasExplicitMatteVoxelLiteral || defaultExplicitMatte;

    const rawGrid = cap?.rawGrid ?? cap?.grid;
    const scan = scanGridMatIds(rawGrid);
    totalOccupiedVoxels += scan.totalOccupied;

    if (!scan.validCells) {
      const failureKind = FAILURE_KINDS.MISSING_MATERIAL_KEYS;
      failures.push({
        entryId,
        packId,
        category,
        module: partModule,
        part,
        rawKey: null,
        voxelCount: 0,
        route,
        failureKind,
        ownershipLane: classifyOwnershipLane(category, failureKind),
        stage: 'raw_grid',
        reason: 'missing_or_invalid_cells_array',
        habitatRound,
      });
      continue;
    }

    if (!scan.hasMaterialKeysArray || scan.materialKeysLength === 0) {
      if (scan.totalOccupied > 0) {
        const failureKind = FAILURE_KINDS.MISSING_MATERIAL_KEYS;
        rawBadKeysByKey.set('__missing__', (rawBadKeysByKey.get('__missing__') ?? 0) + scan.totalOccupied);
        failures.push({
          entryId,
          packId,
          category,
          module: partModule,
          part,
          rawKey: null,
          voxelCount: scan.totalOccupied,
          route,
          failureKind,
          ownershipLane: classifyOwnershipLane(category, failureKind),
          stage: 'raw_grid',
          reason: !scan.hasMaterialKeysArray ? 'grid_omitted_materialKeys' : 'grid_empty_materialKeys',
          habitatRound,
        });
      }
      continue;
    }

    for (const [matId, voxelCount] of scan.countsByMatId.entries()) {
      const hasSlot = matId >= 1 && matId <= rawGrid.materialKeys.length;
      const rawKey = hasSlot ? rawGrid.materialKeys[matId - 1] : null;

      if (!hasSlot || typeof rawKey !== 'string' || rawKey.trim() === '') {
        const failureKind = FAILURE_KINDS.MISSING_MATERIAL_KEYS;
        rawBadKeysByKey.set('__missing__', (rawBadKeysByKey.get('__missing__') ?? 0) + voxelCount);
        failures.push({
          entryId,
          packId,
          category,
          module: partModule,
          part,
          rawKey: rawKey ?? null,
          voxelCount,
          route,
          failureKind,
          ownershipLane: classifyOwnershipLane(category, failureKind),
          stage: 'raw_grid',
          reason: matId === 0 ? 'occupied_cell_matId_zero' : `matId_${matId}_missing_from_materialKeys`,
          habitatRound,
        });
        continue;
      }

      const declared = resolveDeclaredMaterial(rawKey, semTable);
      if (rawKey === 'matte' || rawKey === 'matte_voxel') {
        const isExplicitDeclaration = rawKey === 'matte'
          || hasExplicitMatteVoxelLiteral
          || hasExplicitMatteLiteral
          || matId > 1;
        const failureKind = isExplicitDeclaration
          ? FAILURE_KINDS.ASSET_DECLARED_MATTE
          : FAILURE_KINDS.MISSING_MATERIAL_KEYS;
        const reason = rawKey === 'matte'
          ? 'explicit_matte_key_declared'
          : isExplicitDeclaration
            ? 'explicit_matte_voxel_declared'
            : 'default_slot1_matte_voxel_omitted_material_key';
        rawBadKeysByKey.set(rawKey, (rawBadKeysByKey.get(rawKey) ?? 0) + voxelCount);
        failures.push({
          entryId,
          packId,
          category,
          module: partModule,
          part,
          rawKey,
          voxelCount,
          route,
          failureKind,
          ownershipLane: classifyOwnershipLane(category, failureKind),
          stage: 'raw_grid',
          reason,
          sourceHasExplicitMatte: hasExplicitMatteInSource,
          habitatRound,
        });
        continue;
      }

      if (!declared) {
        const failureKind = FAILURE_KINDS.UNDECLARED_MATERIAL_KEY;
        rawBadKeysByKey.set(rawKey, (rawBadKeysByKey.get(rawKey) ?? 0) + voxelCount);
        failures.push({
          entryId,
          packId,
          category,
          module: partModule,
          part,
          rawKey,
          voxelCount,
          route,
          failureKind,
          ownershipLane: classifyOwnershipLane(category, failureKind),
          stage: 'raw_grid',
          reason: 'undeclared_material_key',
          habitatRound,
        });
        continue;
      }

      if (declared.id === semTable.unknownSolid.id) {
        const failureKind = FAILURE_KINDS.FORBIDDEN_UNKNOWN_SOLID;
        rawBadKeysByKey.set(rawKey, (rawBadKeysByKey.get(rawKey) ?? 0) + voxelCount);
        failures.push({
          entryId,
          packId,
          category,
          module: partModule,
          part,
          rawKey,
          voxelCount,
          route,
          failureKind,
          ownershipLane: classifyOwnershipLane(category, failureKind),
          stage: 'raw_grid',
          reason: 'forbidden_unknown_solid_declared',
          habitatRound,
        });
        continue;
      }

      if (declared.isFluidPlaceholder) {
        const failureKind = FAILURE_KINDS.BAKED_FLUID_PLACEHOLDER;
        rawBadKeysByKey.set(rawKey, (rawBadKeysByKey.get(rawKey) ?? 0) + voxelCount);
        failures.push({
          entryId,
          packId,
          category,
          module: partModule,
          part,
          rawKey,
          voxelCount,
          route,
          failureKind,
          ownershipLane: classifyOwnershipLane(category, failureKind),
          stage: 'raw_grid',
          reason: `baked_fluid_placeholder_${declared.key}`,
          habitatRound,
        });
      }
    }
  }

  if (totalOccupiedVoxels === 0) {
    const failureKind = FAILURE_KINDS.EMPTY_GRID;
    failures.push({
      entryId,
      packId,
      category,
      module: modulePath,
      part: 'root',
      rawKey: null,
      voxelCount: 0,
      route,
      failureKind,
      ownershipLane: classifyOwnershipLane(category, failureKind),
      stage: 'raw_grid',
      reason: 'zero_occupied_voxels',
      habitatRound,
    });
    return { failures, totalOccupiedVoxels: 0, rawFailureCount: failures.length, mergeStageFailureCount: 0 };
  }

  const rawFailureCount = failures.length;
  let mergeStageFailureCount = 0;

  // Check PartGraph grids for any newly introduced fallback (merge_stage_fallback).
  if (partGraph && partGraph.grids && typeof partGraph.grids === 'object') {
    for (const [gridRef, pgGrid] of Object.entries(partGraph.grids)) {
      const scan = scanGridMatIds(pgGrid);
      for (const [matId, voxelCount] of scan.countsByMatId.entries()) {
        const key = (Array.isArray(pgGrid.materialKeys) && matId >= 1 && matId <= pgGrid.materialKeys.length)
          ? pgGrid.materialKeys[matId - 1]
          : null;
        if ((key === 'matte_voxel' || key === 'unknown_solid' || key === null) &&
            !rawBadKeysByKey.has(key ?? '__missing__')) {
          mergeStageFailureCount += 1;
          failures.push({
            entryId,
            packId,
            category,
            module: modulePath,
            part: gridRef,
            rawKey: key,
            voxelCount,
            route,
            failureKind: FAILURE_KINDS.MERGE_STAGE_FALLBACK,
            ownershipLane: OWNERSHIP_LANES.PIPELINE_FIX,
            stage: 'part_capture',
            reason: `part_capture_introduced_${key ?? 'null'}`,
            habitatRound,
          });
        }
      }
    }
  }

  // Check mergedGrid for any newly introduced fallback during mergeCapturedGrids (merge_stage_fallback).
  if (mergedGrid) {
    const mergedScan = scanGridMatIds(mergedGrid);
    for (const [matId, voxelCount] of mergedScan.countsByMatId.entries()) {
      const key = (Array.isArray(mergedGrid.materialKeys) && matId >= 1 && matId <= mergedGrid.materialKeys.length)
        ? mergedGrid.materialKeys[matId - 1]
        : null;
      const declared = typeof key === 'string' ? resolveDeclaredMaterial(key, semTable) : null;
      const isBad = !declared || declared.id === semTable.unknownSolid.id || declared.key === 'matte_voxel';
      if (isBad && !rawBadKeysByKey.has(key ?? '__missing__')) {
        mergeStageFailureCount += 1;
        failures.push({
          entryId,
          packId,
          category,
          module: modulePath,
          part: 'merged',
          rawKey: key,
          voxelCount,
          route,
          failureKind: FAILURE_KINDS.MERGE_STAGE_FALLBACK,
          ownershipLane: OWNERSHIP_LANES.PIPELINE_FIX,
          stage: 'merge_captured_grids',
          reason: `merge_stage_introduced_${key ?? 'null'}`,
          habitatRound,
        });
      }
    }
  }

  failures.sort((a, b) =>
    compare(a.entryId, b.entryId) ||
    compare(a.part, b.part) ||
    compare(String(a.rawKey ?? ''), String(b.rawKey ?? '')) ||
    compare(a.failureKind, b.failureKind)
  );

  return { failures, totalOccupiedVoxels, rawFailureCount, mergeStageFailureCount };
}

function createSourceFileCache() {
  const cache = new Map();
  return {
    read(absPath) {
      if (!absPath) return '';
      if (!cache.has(absPath)) {
        try {
          cache.set(absPath, fs.readFileSync(absPath, 'utf8'));
        } catch {
          cache.set(absPath, '');
        }
      }
      return cache.get(absPath);
    },
  };
}

export async function auditSingleEntry(entryMeta, rawEntry, packAbsPath, {
  semTable = loadSemanticMaterialTable(),
  habitatProfiles = new Map(),
  fileCache = createSourceFileCache(),
} = {}) {
  const { id: entryId, packId, category, route } = entryMeta;
  const defaultRelModule = path.relative(REPO_ROOT, packAbsPath).split(path.sep).join('/');
  const habitatRound = habitatProfiles.get(entryId)?.round ?? null;

  if (!rawEntry || typeof rawEntry.buildVisual !== 'function') {
    const failureKind = FAILURE_KINDS.BUILD_ERROR;
    return {
      entryId,
      ok: false,
      totalOccupiedVoxels: 0,
      failures: [{
        entryId,
        packId,
        category,
        module: defaultRelModule,
        part: 'root',
        rawKey: null,
        voxelCount: 0,
        route,
        failureKind,
        ownershipLane: classifyOwnershipLane(category, failureKind),
        stage: 'resolve',
        reason: 'missing_buildVisual_function',
        habitatRound,
      }],
    };
  }

  const capturedGrids = [];
  const seenRawGrids = new Map();
  let handle = null;
  let primaryCallerModule = defaultRelModule;
  let primaryCallerSourceText = '';

  try {
    const ctx = {
      lodLevel: 0,
      inspectGrid(g, partName = 'root', offset = [0, 0, 0]) {
        const normOffset = Array.isArray(offset) ? [offset[0] ?? 0, offset[1] ?? 0, offset[2] ?? 0] : [0, 0, 0];
        const dupKey = `${partName}|${normOffset[0]},${normOffset[1]},${normOffset[2]}`;
        if (g && seenRawGrids.get(g)?.has(dupKey)) return;
        if (g) {
          if (!seenRawGrids.has(g)) seenRawGrids.set(g, new Set());
          seenRawGrids.get(g).add(dupKey);
        }

        const caller = extractCallerSourceFromStack(new Error().stack, REPO_ROOT);
        const callerModule = caller?.modulePath || defaultRelModule;
        const fullText = caller?.absPath ? fileCache.read(caller.absPath) : '';
        const callerSourceText = caller ? extractSourceWindow(fullText, caller.lineNo) : '';
        if (capturedGrids.length === 0) {
          primaryCallerModule = callerModule;
          primaryCallerSourceText = callerSourceText;
        }

        const rawHasKeys = Array.isArray(g?.materialKeys);
        capturedGrids.push({
          partName,
          offset: normOffset,
          callerModule,
          callerSourceText,
          rawGrid: {
            dimX: g?.dimX,
            dimY: g?.dimY,
            dimZ: g?.dimZ,
            voxelSizeMeters: g?.voxelSizeMeters,
            materialKeys: rawHasKeys ? [...g.materialKeys] : g?.materialKeys,
            cells: g?.cells instanceof Uint32Array
              ? new Uint32Array(g.cells)
              : (Array.isArray(g?.cells) ? [...g.cells] : g?.cells),
          },
          grid: {
            dimX: g?.dimX,
            dimY: g?.dimY,
            dimZ: g?.dimZ,
            voxelSizeMeters: g?.voxelSizeMeters,
            materialKeys: rawHasKeys ? [...g.materialKeys] : null,
            cells: g?.cells instanceof Uint32Array
              ? new Uint32Array(g.cells)
              : (Array.isArray(g?.cells) ? Uint32Array.from(g.cells) : new Uint32Array(0)),
          },
        });
      },
    };

    handle = inspectBuiltGrid(
      () => inspectCraftBuild(entryId, ctx, (c) => rawEntry.buildVisual(c)),
      (grid) => { if (capturedGrids.length === 0) ctx.inspectGrid(grid); },
    );

    let partGraph = null;
    let mergedGrid = null;
    if (capturedGrids.length > 0) {
      const safeForPipeline = capturedGrids.every(
        (c) => Number.isInteger(c.grid.dimX) && c.grid.dimX > 0 &&
          Number.isInteger(c.grid.dimY) && c.grid.dimY > 0 &&
          Number.isInteger(c.grid.dimZ) && c.grid.dimZ > 0 &&
          Number.isFinite(c.grid.voxelSizeMeters) && c.grid.voxelSizeMeters > 0
      );
      if (safeForPipeline) {
        try {
          partGraph = captureParts(handle, capturedGrids);
        } catch {
          partGraph = null;
        }
        try {
          mergedGrid = mergeCapturedGrids(capturedGrids);
        } catch {
          mergedGrid = null;
        }
      }
    }

    const classified = classifyGridMaterialFailures({
      entryId,
      packId,
      category,
      route,
      modulePath: primaryCallerModule,
      sourceText: primaryCallerSourceText,
      capturedGrids,
      partGraph,
      mergedGrid,
      habitatRound,
      semTable,
    });

    return {
      entryId,
      ok: classified.failures.length === 0,
      totalOccupiedVoxels: classified.totalOccupiedVoxels,
      failures: classified.failures,
    };
  } catch (error) {
    const failureKind = FAILURE_KINDS.BUILD_ERROR;
    return {
      entryId,
      ok: false,
      totalOccupiedVoxels: 0,
      failures: [{
        entryId,
        packId,
        category,
        module: primaryCallerModule,
        part: 'root',
        rawKey: null,
        voxelCount: 0,
        route,
        failureKind,
        ownershipLane: classifyOwnershipLane(category, failureKind),
        stage: 'build',
        reason: String(error?.message ?? error).slice(0, 300),
        habitatRound,
      }],
    };
  } finally {
    try { handle?.dispose?.(); } catch { /* ignore dispose errors */ }
  }
}

async function runPackWorker(packIds, { registryPath, idsFilter = null }) {
  registerThreeShim();
  const semTable = loadSemanticMaterialTable();
  const habitatProfiles = loadHabitatProfiles();
  const fileCache = createSourceFileCache();
  const manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/content/packs/manifest.json'), 'utf8'));
  const packRecordById = new Map(manifest.packs.map((p) => [p.packId, p]));
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const recipes = readLandformRecipes();
  const findings = readQualityFindings();
  const packSet = new Set(packIds);
  const idSet = idsFilter ? new Set(idsFilter) : null;

  const entriesByPack = new Map();
  for (const row of registry.entries) {
    if (!packSet.has(row.packId)) continue;
    if (idSet && !idSet.has(row.id)) continue;
    const recipe = recipes.get(row.id);
    const issues = findings.get(row.id);
    const route = worldBakeRoute(row, row.worldBakeRoute, recipe, null, issues);
    if (route !== WORLD_GLB_ROUTE) continue;
    if (!entriesByPack.has(row.packId)) entriesByPack.set(row.packId, []);
    entriesByPack.get(row.packId).push({ ...row, route });
  }

  const failures = [];
  let auditedEntries = 0;
  let passedEntries = 0;
  let failedEntries = 0;

  for (const packId of [...entriesByPack.keys()].sort(compare)) {
    const packRecord = packRecordById.get(packId);
    if (!packRecord) continue;
    const absPackPath = path.resolve(REPO_ROOT, 'src/content/packs', packRecord.modulePath);
    const packMod = await import(pathToFileURL(absPackPath).href);
    const descriptor = packMod.pack || packMod.default || packMod;
    const rawEntries = descriptor.entries || packMod.ENTRIES || [];
    const rawById = new Map();
    for (const e of rawEntries) {
      if (e && e.id) rawById.set(e.id, e);
    }

    for (const entryMeta of entriesByPack.get(packId)) {
      const res = await auditSingleEntry(entryMeta, rawById.get(entryMeta.id), absPackPath, {
        semTable,
        habitatProfiles,
        fileCache,
      });
      auditedEntries += 1;
      if (res.ok) {
        passedEntries += 1;
      } else {
        failedEntries += 1;
        failures.push(...res.failures);
      }
    }
  }

  return { auditedEntries, passedEntries, failedEntries, failures };
}

function buildBalancedPackBatches(packList, packsPerBatch) {
  const heavy = [];
  const normal = [];
  for (const p of packList) {
    if (HEAVY_PACK_PREFIXES.some((prefix) => p.startsWith(prefix))) {
      heavy.push([p]);
    } else {
      normal.push(p);
    }
  }
  const batches = [...heavy];
  for (let i = 0; i < normal.length; i += packsPerBatch) {
    batches.push(normal.slice(i, i + packsPerBatch));
  }
  return batches;
}

function spawnPackWorker(packIds, registryPath, idsFilter) {
  return new Promise((resolve, reject) => {
    const args = [
      '--max-old-space-size=4096',
      __filename,
      '--_worker',
      '--registry', registryPath,
      '--packs', packIds.join(','),
    ];
    if (idsFilter && idsFilter.length > 0) {
      args.push('--ids', idsFilter.join(','));
    }
    const child = spawn(process.execPath, args, {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const outChunks = [];
    const errChunks = [];
    child.stdout.on('data', (c) => outChunks.push(c));
    child.stderr.on('data', (c) => errChunks.push(c));
    child.on('error', reject);
    child.on('close', (code) => {
      const stdout = Buffer.concat(outChunks).toString('utf8').trim();
      const stderr = Buffer.concat(errChunks).toString('utf8').trim();
      if (code !== 0) {
        reject(new Error(`Audit worker exited ${code} for packs [${packIds.slice(0, 3).join(',')}]: ${stderr.slice(-600)}`));
        return;
      }
      try {
        const jsonStart = stdout.indexOf('{');
        resolve(JSON.parse(stdout.slice(jsonStart)));
      } catch (err) {
        reject(new Error(`Failed to parse worker JSON: ${err.message}\n${stdout.slice(0, 400)}`));
      }
    });
  });
}

export function summarizeAuditFailures(failures, {
  totalCatalogEntries = 0,
  totalWorldGlbEntries = 0,
  auditedEntries = 0,
  passedEntries = 0,
  failedEntries = 0,
  routeCounts = {},
} = {}) {
  const byFailureKind = new Map();
  const byOwnershipLane = new Map();
  const byPack = new Map();
  const byCategory = new Map();
  const byRawKey = new Map();
  const entriesByFailureKind = new Map();
  const entriesByOwnershipLane = new Map();
  const habitatFailingEntryIds = new Set();

  for (const f of failures) {
    byFailureKind.set(f.failureKind, (byFailureKind.get(f.failureKind) ?? 0) + 1);
    byOwnershipLane.set(f.ownershipLane, (byOwnershipLane.get(f.ownershipLane) ?? 0) + 1);
    byPack.set(f.packId, (byPack.get(f.packId) ?? 0) + 1);
    byCategory.set(f.category, (byCategory.get(f.category) ?? 0) + 1);
    const rk = f.rawKey === null ? '<null>' : String(f.rawKey);
    byRawKey.set(rk, (byRawKey.get(rk) ?? 0) + 1);

    if (!entriesByFailureKind.has(f.failureKind)) entriesByFailureKind.set(f.failureKind, new Set());
    entriesByFailureKind.get(f.failureKind).add(f.entryId);

    if (!entriesByOwnershipLane.has(f.ownershipLane)) entriesByOwnershipLane.set(f.ownershipLane, new Set());
    entriesByOwnershipLane.get(f.ownershipLane).add(f.entryId);

    if (f.habitatRound !== null && f.habitatRound !== undefined) {
      habitatFailingEntryIds.add(f.entryId);
    }
  }

  return {
    totalCatalogEntries,
    totalWorldGlbEntries,
    auditedEntries,
    passedEntries,
    failedEntries,
    totalFailureRecords: failures.length,
    habitatProfileFailingEntries: habitatFailingEntryIds.size,
    routeCounts,
    failureRecordsByKind: sortedObject(byFailureKind),
    uniqueEntriesByFailureKind: sortedObject(
      new Map([...entriesByFailureKind.entries()].map(([k, s]) => [k, s.size]))
    ),
    failureRecordsByOwnershipLane: sortedObject(byOwnershipLane),
    uniqueEntriesByOwnershipLane: sortedObject(
      new Map([...entriesByOwnershipLane.entries()].map(([k, s]) => [k, s.size]))
    ),
    failureRecordsByCategory: sortedObject(byCategory),
    failureRecordsByPack: sortedObject(byPack),
    failureRecordsByRawKey: sortedObject(byRawKey),
  };
}

export async function auditCatalogMaterials({
  registryPath = DEFAULT_REGISTRY_PATH,
  ids = null,
  packs = null,
  categories = null,
  workers = Math.max(1, Math.min(6, os.cpus().length - 1)),
  packsPerBatch = 6,
  inProcess = false,
} = {}) {
  const startedAt = Date.now();
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const recipes = readLandformRecipes();
  const findings = readQualityFindings();
  const idSet = ids && ids.length > 0 ? new Set(ids) : null;
  const packFilter = packs && packs.length > 0 ? new Set(packs) : null;
  const categoryFilter = categories && categories.length > 0 ? new Set(categories) : null;

  const routeCounts = new Map();
  const selectedPacks = new Set();
  const selectedIds = [];
  let totalWorldGlbEntries = 0;

  for (const row of registry.entries) {
    const recipe = recipes.get(row.id);
    const issues = findings.get(row.id);
    const route = worldBakeRoute(row, row.worldBakeRoute, recipe, null, issues);
    routeCounts.set(route, (routeCounts.get(route) ?? 0) + 1);
    if (route !== WORLD_GLB_ROUTE) continue;
    totalWorldGlbEntries += 1;
    if (idSet && !idSet.has(row.id)) continue;
    if (packFilter && !packFilter.has(row.packId)) continue;
    if (categoryFilter && !categoryFilter.has(row.category)) continue;
    selectedPacks.add(row.packId);
    selectedIds.push(row.id);
  }

  const packList = [...selectedPacks].sort(compare);
  const allFailures = [];
  let auditedEntries = 0;
  let passedEntries = 0;
  let failedEntries = 0;

  if (inProcess || packList.length <= 2) {
    const res = await runPackWorker(packList, {
      registryPath,
      idsFilter: idSet || categoryFilter ? selectedIds : null,
    });
    auditedEntries = res.auditedEntries;
    passedEntries = res.passedEntries;
    failedEntries = res.failedEntries;
    allFailures.push(...res.failures);
  } else {
    const batches = buildBalancedPackBatches(packList, packsPerBatch);
    const maxConcurrency = Math.max(1, Math.min(workers, batches.length));
    let cursor = 0;
    const results = new Array(batches.length);
    async function workerLoop() {
      while (cursor < batches.length) {
        const myIdx = cursor;
        cursor += 1;
        results[myIdx] = await spawnPackWorker(
          batches[myIdx],
          registryPath,
          idSet || categoryFilter ? selectedIds : null,
        );
      }
    }
    await Promise.all(Array.from({ length: maxConcurrency }, () => workerLoop()));
    for (const res of results) {
      auditedEntries += res.auditedEntries;
      passedEntries += res.passedEntries;
      failedEntries += res.failedEntries;
      allFailures.push(...res.failures);
    }
  }

  allFailures.sort((a, b) =>
    compare(a.entryId, b.entryId) ||
    compare(a.part, b.part) ||
    compare(String(a.rawKey ?? ''), String(b.rawKey ?? '')) ||
    compare(a.failureKind, b.failureKind)
  );

  const summary = summarizeAuditFailures(allFailures, {
    totalCatalogEntries: registry.totalEntries,
    totalWorldGlbEntries,
    auditedEntries,
    passedEntries,
    failedEntries,
    routeCounts: sortedObject(routeCounts),
  });

  return {
    schemaVersion: 1,
    tool: 'v5-material-audit/audit-catalog-materials',
    registrySha256: registry.contentSha256,
    elapsedMs: Date.now() - startedAt,
    summary,
    failures: allFailures,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      registry: { type: 'string', default: DEFAULT_REGISTRY_PATH },
      out: { type: 'string' },
      ids: { type: 'string' },
      packs: { type: 'string' },
      categories: { type: 'string' },
      workers: { type: 'string' },
      'in-process': { type: 'boolean' },
      _worker: { type: 'boolean' },
      json: { type: 'boolean' },
    },
  });

  const ids = values.ids ? values.ids.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const packs = values.packs ? values.packs.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const categories = values.categories ? values.categories.split(',').map((s) => s.trim()).filter(Boolean) : null;

  if (values._worker) {
    const res = await runPackWorker(packs || [], {
      registryPath: path.resolve(values.registry),
      idsFilter: ids,
    });
    process.stdout.write(`${JSON.stringify(res)}\n`);
    return;
  }

  const report = await auditCatalogMaterials({
    registryPath: path.resolve(values.registry),
    ids,
    packs,
    categories,
    workers: values.workers ? Number(values.workers) : undefined,
    inProcess: Boolean(values['in-process']),
  });

  if (values.out) {
    const outPath = path.resolve(values.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }

  console.log(JSON.stringify(
    values.out ? { out: path.resolve(values.out), summary: report.summary, elapsedMs: report.elapsedMs } : report,
    null,
    2,
  ));
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[audit-catalog-materials] Fatal: ${err?.stack ?? err}`);
    process.exitCode = 1;
  });
}
