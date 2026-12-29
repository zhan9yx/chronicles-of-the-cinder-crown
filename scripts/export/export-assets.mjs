#!/usr/bin/env node
/**
 * Engine-neutral offline asset exporter CLI and library.
 * Exports voxel assets from src/content/packs/** into:
 *   - <id>.cvox (binary RLE voxel container with semantic material IDs & CRC32)
 *   - <id>.glb  (zero-Three.js glTF 2.0 binary in pure-geometric atlas or vertex-color mode,
 *                with 3 LOD tiers, bones & sockets)
 *   - <id>.meta.json (neutral metadata, vertex compression stats, atlas stats, skeleton,
 *                     fluid containers & 3D BFS watertightness audit)
 *
 * CLI usage:
 *   node scripts/export/export-assets.mjs --spike --out <dir> [--mesh-mode atlas|vertex]
 *   node scripts/export/export-assets.mjs --id <entryId> --pack <packId> --out <dir> [--strict-materials]
 *   node scripts/export/export-assets.mjs --batch --ids a,b,c --out <dir> [--resume] [--skip-cvox]
 *   node scripts/export/export-assets.mjs --batch --pack <packId> --limit 5 --out <dir>
 *   node scripts/export/export-assets.mjs --check-three-shim
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { registerThreeShim, scanThreeImports } from './lib/three-shim-loader.mjs';
import { computeDropInPackSource } from '../build/pack-delivery.mjs';
import { auditSemanticCoverage } from '../engineering/lib/semantic-coverage.mjs';
import {
  classifyFluidPlaceholder,
  loadSemanticMaterialTable,
  resolveSemanticMaterial,
} from './lib/semantic-materials.mjs';
import { encodeCvox } from './lib/voxel-pack-format.mjs';
import { inspectGlb, validateGlbHeader, writeGlb } from './lib/glb-writer.mjs';
import { downsampleVoxelGrid, pageFaces } from './lib/atlas-greedy-mesher.mjs';
import { captureParts } from './lib/part-capture.mjs';
import { inspectBuiltGrid } from '../../src/core/VoxelCraftKernel.js';
import { extractFixtureSidecars } from './lib/fixture-sidecars.mjs';
import { inspectCraftBuild } from '../../src/core/VoxelV3SurfaceCraft.js';
import { validateBundleIndex, writeBundle } from './lib/asset-manifest.mjs';
import {
  isArchitecturalCategory,
  sanitizeBuildingClothParts,
} from '../../src/core/asset_runtime/clothPlacementSanitizer.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_MAX_GLB_BYTES = 5 * 1024 * 1024;
const DEFAULT_LOD_STEPS = Object.freeze([1, 2, 4]);
export const EXPORT_META_SCHEMA_VERSION = 1;
export const EXPORT_SIDECAR_REVISION = 4;

const BASE_APRON_CATEGORIES = new Set(['building', 'complex', 'biome_wonder', 'settlement_layout']);
const ORGANIC_APRON_MATERIALS = new Set(['grass_foliage', 'dirt_soil', 'sand_gravel', 'snow_ice']);
const DEFAULT_MAX_APRON_HEIGHT_M = 0.375;
const APRON_SAFETY_DILATION_VOX = 2;

export function isBaseApronCategory(category) {
  return BASE_APRON_CATEGORIES.has(String(category || '').trim().toLowerCase());
}

let cachedManifestData = null;
const cachedPackModules = new Map();

function loadManifestCached() {
  if (!cachedManifestData) {
    const manifestPath = path.resolve(REPO_ROOT, 'src/content/packs/manifest.json');
    cachedManifestData = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  }
  return cachedManifestData;
}

async function loadPackRecordCached(packRecord) {
  const key = packRecord.packId;
  if (cachedPackModules.has(key)) {
    return cachedPackModules.get(key);
  }
  const absPackPath = path.resolve(REPO_ROOT, 'src/content/packs', packRecord.modulePath);
  const packMod = await import(pathToFileURL(absPackPath).href);
  const descriptor = packMod.pack || packMod.default || packMod;
  const entries = descriptor.entries || packMod.ENTRIES || [];
  const entryById = new Map();
  for (const e of entries) {
    if (e && e.id) entryById.set(e.id, e);
  }
  const record = {
    packId: packRecord.packId,
    domain: packRecord.domain,
    absPath: absPackPath,
    packMod,
    descriptor,
    entries,
    entryById,
  };
  cachedPackModules.set(key, record);
  return record;
}

/**
 * Resolves a dual-variant catalog entry (`entry.styleVariants.v1` / `.v2`) to its
 * active variant entry. Defaults to `'v1'` (true Version 1 sculpted geometry).
 * Non-dual entries report `styleVariant: 'single'`.
 */
export function resolveStyleVariantEntry(entry, requestedVariant = 'v1') {
  if (!entry || typeof entry !== 'object') {
    return { activeEntry: entry, styleVariant: 'single', isDualVariant: false };
  }
  const sv = entry.styleVariants;
  if (!sv || typeof sv !== 'object' || !sv.v1 || !sv.v2) {
    return { activeEntry: entry, styleVariant: 'single', isDualVariant: false };
  }
  const normalized = requestedVariant === 'v2' || requestedVariant === 'variantB' ? 'v2' : 'v1';
  return {
    activeEntry: sv[normalized] || entry,
    styleVariant: normalized,
    isDualVariant: true,
  };
}

function clonePlainJson(value, depth = 0) {
  if (depth > 16 || value === undefined || typeof value === 'function' || typeof value === 'symbol') {
    return undefined;
  }
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (ArrayBuffer.isView(value)) {
    return Array.from(value);
  }
  if (Array.isArray(value)) {
    const out = [];
    for (let i = 0; i < value.length; i += 1) {
      const c = clonePlainJson(value[i], depth + 1);
      if (c !== undefined) out.push(c);
    }
    return out;
  }
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'object3D' || k === 'handle' || k === 'buffers' || k === 'dispose') continue;
      const c = clonePlainJson(v, depth + 1);
      if (c !== undefined) out[k] = c;
    }
    return out;
  }
  return undefined;
}

function round4(n) {
  return Math.round((Number(n) || 0) * 10000) / 10000;
}

function normalizeBoundsRecord(rawBounds) {
  if (!rawBounds || typeof rawBounds !== 'object') return null;
  const minRaw = rawBounds.min;
  const maxRaw = rawBounds.max;
  if (!minRaw || !maxRaw) return null;
  const minX = Array.isArray(minRaw) ? Number(minRaw[0]) : Number(minRaw.x);
  const minY = Array.isArray(minRaw) ? Number(minRaw[1]) : Number(minRaw.y);
  const minZ = Array.isArray(minRaw) ? Number(minRaw[2]) : Number(minRaw.z);
  const maxX = Array.isArray(maxRaw) ? Number(maxRaw[0]) : Number(maxRaw.x);
  const maxY = Array.isArray(maxRaw) ? Number(maxRaw[1]) : Number(maxRaw.y);
  const maxZ = Array.isArray(maxRaw) ? Number(maxRaw[2]) : Number(maxRaw.z);
  if (![minX, minY, minZ, maxX, maxY, maxZ].every(Number.isFinite)) return null;
  return {
    min: { x: round4(minX), y: round4(minY), z: round4(minZ) },
    max: { x: round4(maxX), y: round4(maxY), z: round4(maxZ) },
    size: {
      x: round4(maxX - minX),
      y: round4(maxY - minY),
      z: round4(maxZ - minZ),
    },
  };
}

export const SPIKE_ASSETS = Object.freeze([
  Object.freeze({
    entryId: 'c9_blp_fountain_atrium_courtyard',
    packId: 'pack_c9_world_event_and_estate_blueprints',
    modulePath: 'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_fountain_atrium_courtyard.js',
    nameZh: '喷泉中庭院落',
    category: 'settlement_layout',
  }),
  Object.freeze({
    entryId: 'cfam_wolf_grey_pack',
    packId: 'pack_fauna_creature_families_core',
    modulePath: 'src/content/packs/fauna/creature_families_core/fam_wolf_pack.js',
    nameZh: '林缘灰狼',
    category: 'fauna',
  }),
  Object.freeze({
    entryId: 'c4_ca_furn_basalt_quenching_oil_trough',
    packId: 'pack_c4_culture_copperanvil_deepforge_railworks',
    modulePath: 'src/content/packs/cultures/copperanvil_deepforge_railworks/wt_02_basalt_quenching_trough.js',
    nameZh: '玄武岩黄铜箍淬火油槽架',
    category: 'furnishing',
  }),
]);

function sha256File(absPath) {
  const buf = fs.readFileSync(absPath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function computeOccupiedBounds(grid) {
  let minX = grid.dimX;
  let minY = grid.dimY;
  let minZ = grid.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  let solidCount = 0;
  const { dimX, dimY, dimZ } = grid;
  const cells = grid.cells || grid.packedCells;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yBase = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const rowBase = yBase + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[rowBase + x] === 0) continue;
        solidCount += 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  if (solidCount === 0) {
    return { minX: 0, minY: 0, minZ: 0, maxX: 0, maxY: 0, maxZ: 0, solidCount: 0 };
  }
  return { minX, minY, minZ, maxX, maxY, maxZ, solidCount };
}

/**
 * Strips static baked fluid placeholder voxels from a VoxelCraftGrid in place
 * before meshing, returning the count of stripped voxels.
 */
function stripFluidPlaceholdersFromGrid(grid, semTable) {
  if (!Array.isArray(grid?.materialKeys) || grid.materialKeys.length === 0) return 0;
  const matKeys = grid.materialKeys;
  const fluidMatIds = new Set();
  for (let i = 0; i < matKeys.length; i += 1) {
    const cls = classifyFluidPlaceholder(matKeys[i], null, semTable);
    if (cls.isFluidPlaceholder) {
      fluidMatIds.add(i + 1);
    }
  }
  if (fluidMatIds.size === 0) return 0;

  let stripped = 0;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    if (fluidMatIds.has(matId)) {
      cells[i] = 0;
      stripped += 1;
    }
  }
  return stripped;
}

function classifyApronMaterialFromRgb(rgb) {
  const r = (rgb >>> 16) & 0xff;
  const g = (rgb >>> 8) & 0xff;
  const b = rgb & 0xff;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  if (g > r + 14 && g > b + 12 && g >= 58) return 'grass_foliage';
  if (r >= 205 && g >= 210 && b >= 215 && spread <= 28) return 'snow_ice';
  if (r >= 168 && g >= 140 && b >= 86 && r > g && g > b && (r - b) >= 34) return 'sand_gravel';
  if (r >= 52 && r <= 138 && g >= 36 && g <= 108 && b >= 18 && b <= 78 && r > g && g > b) return 'dirt_soil';
  if (spread <= 34 && r >= 68 && r <= 208) return 'stone_masonry';
  return 'other_arch';
}

function buildApronMaterialLookup(materialKeys, semTable) {
  const keys = Array.isArray(materialKeys) ? materialKeys : [];
  const lookup = new Array(keys.length + 1).fill('rgb_infer');
  for (let i = 0; i < keys.length; i += 1) {
    const rawKey = keys[i];
    if (!rawKey) {
      lookup[i + 1] = 'rgb_infer';
      continue;
    }
    const sem = resolveSemanticMaterial(rawKey, null, semTable);
    if (sem.id === 22) lookup[i + 1] = 'grass_foliage';
    else if (sem.id === 23) lookup[i + 1] = 'dirt_soil';
    else if (sem.id === 24) lookup[i + 1] = 'sand_gravel';
    else if (sem.id === 25 || sem.id === 26) lookup[i + 1] = 'snow_ice';
    else if (sem.id === 2 || sem.id === 3) lookup[i + 1] = 'stone_masonry';
    else if (sem.id === 5 || sem.id === 28) lookup[i + 1] = 'timber_deck';
    else if (sem.id === 29 || sem.id === 1) lookup[i + 1] = 'rgb_infer';
    else lookup[i + 1] = 'other_arch';
  }
  return lookup;
}

function resolveCellApronMaterial(cellVal, matLookup) {
  const matId = (cellVal >>> 24) & 0xff;
  const tag = matId < matLookup.length ? matLookup[matId] : 'rgb_infer';
  return tag === 'rgb_infer' ? classifyApronMaterialFromRgb(cellVal & 0x00ffffff) : tag;
}

function mapApronClass(hasExteriorApron, dominantApronMaterial) {
  if (!hasExteriorApron) return 'clean_plinth';
  if (dominantApronMaterial === 'grass_foliage') return 'organic_lawn';
  if (dominantApronMaterial === 'dirt_soil') return 'organic_soil';
  if (dominantApronMaterial === 'sand_gravel') return 'organic_sand';
  if (dominantApronMaterial === 'snow_ice') return 'organic_snow';
  if (dominantApronMaterial === 'timber_deck') return 'timber_deck';
  if (dominantApronMaterial === 'stone_masonry') return 'stone_cobble';
  return 'stone_cobble';
}

function analyzeBaseApronLayout(grid, semTable, options = {}) {
  const dimX = grid?.dimX ?? 0;
  const dimY = grid?.dimY ?? 0;
  const dimZ = grid?.dimZ ?? 0;
  const cells = grid?.cells || grid?.packedCells;
  const vs = Number(grid?.voxelSizeMeters) || 0.0625;
  const maxApronHeightM = Number.isFinite(options.maxApronHeightM)
    ? options.maxApronHeightM
    : DEFAULT_MAX_APRON_HEIGHT_M;
  const safetyRadiusVox = Number.isInteger(options.safetyRadiusVox)
    ? Math.max(0, options.safetyRadiusVox)
    : APRON_SAFETY_DILATION_VOX;
  const boundsMinY = Number.isFinite(options.bounds?.min?.y) ? Number(options.bounds.min.y) : 0;

  if (!cells || dimX <= 0 || dimY <= 0 || dimZ <= 0) {
    return {
      meta: {
        hasExteriorApron: false,
        apronClass: 'clean_plinth',
        apronAreaM2: 0,
        apronOrganicAreaM2: 0,
        apronThicknessM: 0,
        dominantApronMaterial: 'clean_plinth',
        minY: round4(boundsMinY),
        suggestedSinkM: boundsMinY <= -0.25 ? 0 : round4(Math.max(0, 0.12 + Math.min(0, boundsMinY))),
        wallFootprintBoundsXZ: null,
        strippableOrganicVoxels: 0,
        strippedOrganicApronVoxels: 0,
        organicApronStripped: false,
      },
      strippableColMinY: null,
      apronTopVoxMax: -1,
      matLookup: [],
      occ: { minX: 0, minY: 0, minZ: 0, maxX: 0, maxY: 0, maxZ: 0, solidCount: 0 },
    };
  }

  const occ = computeOccupiedBounds({ dimX, dimY, dimZ, cells });
  if (occ.solidCount === 0) {
    return {
      meta: {
        hasExteriorApron: false,
        apronClass: 'clean_plinth',
        apronAreaM2: 0,
        apronOrganicAreaM2: 0,
        apronThicknessM: 0,
        dominantApronMaterial: 'clean_plinth',
        minY: round4(boundsMinY),
        suggestedSinkM: boundsMinY <= -0.25 ? 0 : round4(Math.max(0, 0.12 + Math.min(0, boundsMinY))),
        wallFootprintBoundsXZ: null,
        strippableOrganicVoxels: 0,
        strippedOrganicApronVoxels: 0,
        organicApronStripped: false,
      },
      strippableColMinY: null,
      apronTopVoxMax: -1,
      matLookup: [],
      occ,
    };
  }

  const matLookup = buildApronMaterialLookup(grid.materialKeys, semTable);
  const strideY = dimX * dimZ;
  const colCount = dimX * dimZ;

  // Grade Y voxel corresponding to local y = 0.0m (handles both minY == 0 and below-grade skirts minY < 0).
  const gradeVoxY = boundsMinY < -1e-4
    ? Math.min(occ.maxY, occ.minY + Math.max(0, Math.round(-boundsMinY / vs)))
    : occ.minY;
  // Allow up to 0.40m on 0.05m grids (8 voxels) and 0.375m on 0.0625m grids (6 voxels).
  const effectiveCapM = maxApronHeightM + Math.min(0.031, vs * 0.62);
  const apronSpanVox = Math.max(1, Math.floor((effectiveCapM + 1e-6) / vs));
  const apronTopVoxMax = Math.min(dimY - 1, gradeVoxY + apronSpanVox - 1);

  const colTopY = new Int32Array(colCount).fill(-1);
  const colTopCell = new Uint32Array(colCount);
  const colStructural = new Uint8Array(colCount);

  for (let y = occ.minY; y <= occ.maxY; y += 1) {
    const yBase = y * strideY;
    const aboveApron = y > apronTopVoxMax;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const rowBase = yBase + z * dimX;
      const colRow = z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        const v = cells[rowBase + x];
        if (v === 0) continue;
        const cIdx = colRow + x;
        colTopY[cIdx] = y;
        colTopCell[cIdx] = v;
        if (aboveApron) colStructural[cIdx] = 1;
      }
    }
  }

  // 2D 4-connected BFS from occupied XZ perimeter through non-structural columns.
  // Stops at walls, roofs, doorways with lintels, fences, planters, and props above apronTopVoxMax,
  // so enclosed interior floors are NEVER classified as exterior aprons and NEVER stripped.
  const exteriorVisited = new Uint8Array(colCount);
  const queueX = [];
  const queueZ = [];
  const trySeed = (x, z) => {
    const cIdx = z * dimX + x;
    if (exteriorVisited[cIdx] || colStructural[cIdx]) return;
    exteriorVisited[cIdx] = 1;
    queueX.push(x);
    queueZ.push(z);
  };
  for (let x = occ.minX; x <= occ.maxX; x += 1) {
    trySeed(x, occ.minZ);
    trySeed(x, occ.maxZ);
  }
  for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
    trySeed(occ.minX, z);
    trySeed(occ.maxX, z);
  }
  for (let head = 0; head < queueX.length; head += 1) {
    const x = queueX[head];
    const z = queueZ[head];
    if (x > occ.minX) trySeed(x - 1, z);
    if (x < occ.maxX) trySeed(x + 1, z);
    if (z > occ.minZ) trySeed(x, z - 1);
    if (z < occ.maxZ) trySeed(x, z + 1);
  }

  // Compute structural wall/roof XZ footprint bounds + 2-voxel safety collar around structural columns.
  let wallMinX = dimX;
  let wallMaxX = -1;
  let wallMinZ = dimZ;
  let wallMaxZ = -1;
  const protectedCol = new Uint8Array(colCount);
  for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
    const colRow = z * dimX;
    for (let x = occ.minX; x <= occ.maxX; x += 1) {
      if (!colStructural[colRow + x]) continue;
      if (x < wallMinX) wallMinX = x;
      if (x > wallMaxX) wallMaxX = x;
      if (z < wallMinZ) wallMinZ = z;
      if (z > wallMaxZ) wallMaxZ = z;
      const z0 = Math.max(occ.minZ, z - safetyRadiusVox);
      const z1 = Math.min(occ.maxZ, z + safetyRadiusVox);
      const x0 = Math.max(occ.minX, x - safetyRadiusVox);
      const x1 = Math.min(occ.maxX, x + safetyRadiusVox);
      for (let pz = z0; pz <= z1; pz += 1) {
        const pRow = pz * dimX;
        for (let px = x0; px <= x1; px += 1) {
          protectedCol[pRow + px] = 1;
        }
      }
    }
  }

  let exteriorApronCols = 0;
  let exteriorOrganicCols = 0;
  const matColCounts = Object.create(null);
  const thicknessHist = new Map();
  // Per-column lowest Y to strip for exterior organic apron caps (-1 = do not strip).
  const strippableColMinY = new Int32Array(colCount).fill(-1);
  let strippableOrganicVoxels = 0;

  for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
    const colRow = z * dimX;
    for (let x = occ.minX; x <= occ.maxX; x += 1) {
      const cIdx = colRow + x;
      if (!exteriorVisited[cIdx] || colStructural[cIdx]) continue;
      const topY = colTopY[cIdx];
      if (topY < occ.minY) continue;
      const matTag = resolveCellApronMaterial(colTopCell[cIdx], matLookup);
      exteriorApronCols += 1;
      matColCounts[matTag] = (matColCounts[matTag] || 0) + 1;

      const thickVox = Math.max(1, topY - gradeVoxY + 1);
      thicknessHist.set(thickVox, (thicknessHist.get(thickVox) || 0) + 1);

      if (ORGANIC_APRON_MATERIALS.has(matTag)) {
        exteriorOrganicCols += 1;
        if (!protectedCol[cIdx]) {
          // Strip contiguous organic apron voxels downward from topY, stopping at the first
          // architectural stone/timber voxel underneath so stone pads & steps stay 100% intact.
          let columnVoxels = 0;
          let stripFromY = topY + 1;
          for (let y = topY; y >= occ.minY; y -= 1) {
            const cellVal = cells[y * strideY + cIdx];
            if (cellVal === 0) {
              stripFromY = y;
              continue;
            }
            const vMat = resolveCellApronMaterial(cellVal, matLookup);
            if (!ORGANIC_APRON_MATERIALS.has(vMat)) {
              break;
            }
            columnVoxels += 1;
            stripFromY = y;
          }
          if (columnVoxels > 0 && stripFromY <= topY) {
            strippableColMinY[cIdx] = stripFromY;
            strippableOrganicVoxels += columnVoxels;
          }
        }
      }
    }
  }

  const colAreaM2 = vs * vs;
  const apronAreaM2 = round4(exteriorApronCols * colAreaM2);
  const apronOrganicAreaM2 = round4(exteriorOrganicCols * colAreaM2);
  const hasExteriorApron = apronAreaM2 >= 4.0 || apronOrganicAreaM2 >= 2.0;

  // Compute median exterior apron thickness in meters.
  let apronThicknessM = 0;
  if (exteriorApronCols > 0) {
    const sortedBins = [...thicknessHist.entries()].sort((a, b) => a[0] - b[0]);
    const half = exteriorApronCols * 0.5;
    let accum = 0;
    for (const [voxH, cnt] of sortedBins) {
      accum += cnt;
      if (accum >= half) {
        apronThicknessM = round4(voxH * vs);
        break;
      }
    }
  }

  let dominantApronMaterial = 'clean_plinth';
  if (hasExteriorApron) {
    let bestMat = 'stone_masonry';
    let bestCnt = -1;
    for (const [m, cnt] of Object.entries(matColCounts)) {
      if (cnt > bestCnt) {
        bestCnt = cnt;
        bestMat = m;
      }
    }
    dominantApronMaterial = bestMat;
  }
  const apronClass = mapApronClass(hasExteriorApron, dominantApronMaterial);

  let suggestedSinkM = 0;
  if (boundsMinY <= -0.25) {
    suggestedSinkM = 0;
  } else if (!hasExteriorApron) {
    suggestedSinkM = boundsMinY >= -0.01 ? 0.12 : round4(Math.max(0, 0.12 + boundsMinY));
  } else if (apronOrganicAreaM2 >= 2.0) {
    suggestedSinkM = round4(Math.min(0.36, Math.max(0.08, apronThicknessM * 0.75)));
  } else {
    suggestedSinkM = round4(Math.min(0.20, Math.max(0.06, apronThicknessM * 0.65)));
  }

  let wallFootprintBoundsXZ = null;
  if (wallMaxX >= wallMinX && wallMaxZ >= wallMinZ) {
    const cx = (occ.minX + occ.maxX + 1) * 0.5;
    const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
    wallFootprintBoundsXZ = {
      minX: round4((wallMinX - cx) * vs),
      maxX: round4((wallMaxX + 1 - cx) * vs),
      minZ: round4((wallMinZ - cz) * vs),
      maxZ: round4((wallMaxZ + 1 - cz) * vs),
    };
  }

  return {
    meta: {
      hasExteriorApron,
      apronClass,
      apronAreaM2,
      apronOrganicAreaM2,
      apronThicknessM: hasExteriorApron ? apronThicknessM : 0,
      dominantApronMaterial,
      minY: round4(boundsMinY),
      suggestedSinkM,
      wallFootprintBoundsXZ,
      strippableOrganicVoxels,
      strippedOrganicApronVoxels: 0,
      organicApronStripped: false,
    },
    strippableColMinY,
    apronTopVoxMax,
    matLookup,
    occ,
  };
}

/**
 * Inspects unroofed exterior perimeter voxels (y <= 0.375m..0.40m above grade) on a
 * building/complex/biome_wonder grid and emits structured `baseApronMeta`.
 */
export function classifyBaseApron(grid, semTable = loadSemanticMaterialTable(), options = {}) {
  return analyzeBaseApronLayout(grid, semTable, options).meta;
}

/**
 * Strips flat unroofed exterior organic ground apron voxels (foliage/grass, soil/dirt,
 * sand, snow/ice) outside structural walls (with a 2-voxel safety collar around all walls,
 * fences, planters, posts, and props) in place before meshing.
 * NEVER removes interior floors, architectural stone thresholds, cobble forecourts, or steps.
 *
 * Returns `{ strippedVoxels, preStripMeta, postStripMeta }`.
 */
export function stripOrganicApronFromGrid(grid, semTable = loadSemanticMaterialTable(), options = {}) {
  const analysis = analyzeBaseApronLayout(grid, semTable, options);
  const { strippableColMinY, apronTopVoxMax, occ } = analysis;
  const cells = grid?.cells || grid?.packedCells;
  if (!cells || !strippableColMinY || analysis.meta.strippableOrganicVoxels <= 0) {
    return {
      strippedVoxels: 0,
      preStripMeta: analysis.meta,
      postStripMeta: analysis.meta,
    };
  }

  const { dimX, dimZ } = grid;
  const strideY = dimX * dimZ;
  let strippedVoxels = 0;

  for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
    const colRow = z * dimX;
    for (let x = occ.minX; x <= occ.maxX; x += 1) {
      const cIdx = colRow + x;
      const minStripY = strippableColMinY[cIdx];
      if (minStripY < 0) continue;
      for (let y = minStripY; y <= apronTopVoxMax; y += 1) {
        const idx = y * strideY + cIdx;
        if (cells[idx] !== 0) {
          cells[idx] = 0;
          strippedVoxels += 1;
        }
      }
    }
  }

  if (strippedVoxels === 0) {
    return {
      strippedVoxels: 0,
      preStripMeta: analysis.meta,
      postStripMeta: analysis.meta,
    };
  }

  const post = analyzeBaseApronLayout(grid, semTable, options).meta;
  const postStripMeta = {
    ...post,
    strippedOrganicApronVoxels: strippedVoxels,
    organicApronStripped: true,
    preStripApronOrganicAreaM2: analysis.meta.apronOrganicAreaM2,
  };
  return {
    strippedVoxels,
    preStripMeta: analysis.meta,
    postStripMeta,
  };
}

/**
 * Merges one or more captured VoxelCraftGrid instances (e.g. from multi-bone rigs)
 * into a single unified grid for `.cvox` serialization and semantic material stats.
 */
export function mergeCapturedGrids(captured) {
  if (captured.length === 0) {
    throw new Error('No VoxelCraftGrid captured via ctx.inspectGrid');
  }
  if (captured.length === 1) {
    const { grid } = captured[0];
    return {
      dimX: grid.dimX,
      dimY: grid.dimY,
      dimZ: grid.dimZ,
      voxelSizeMeters: grid.voxelSizeMeters,
      materialKeys: Array.isArray(grid.materialKeys) ? [...grid.materialKeys] : null,
      ...(Array.isArray(grid.palette) ? { palette: grid.palette.map((e) => ({ ...e })) } : {}),
      ...(Array.isArray(grid.materialSemanticIds) ? { materialSemanticIds: [...grid.materialSemanticIds] } : {}),
      packedCells: new Uint32Array(grid.cells),
      originOffset: [0, 0, 0],
    };
  }

  const voxelSizeMeters = captured[0].grid.voxelSizeMeters;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const item of captured) {
    const { grid, offset } = item;
    const ox = Math.round(offset?.[0] ?? 0);
    const oy = Math.round(offset?.[1] ?? 0);
    const oz = Math.round(offset?.[2] ?? 0);
    const occ = computeOccupiedBounds(grid);
    if (occ.solidCount === 0) continue;
    if (occ.minX + ox < minX) minX = occ.minX + ox;
    if (occ.minY + oy < minY) minY = occ.minY + oy;
    if (occ.minZ + oz < minZ) minZ = occ.minZ + oz;
    if (occ.maxX + ox > maxX) maxX = occ.maxX + ox;
    if (occ.maxY + oy > maxY) maxY = occ.maxY + oy;
    if (occ.maxZ + oz > maxZ) maxZ = occ.maxZ + oz;
  }

  if (!Number.isFinite(minX)) {
    return {
      dimX: 1,
      dimY: 1,
      dimZ: 1,
      voxelSizeMeters,
      materialKeys: [],
      packedCells: new Uint32Array(1),
      originOffset: [0, 0, 0],
    };
  }

  const dimX = maxX - minX + 1;
  const dimY = maxY - minY + 1;
  const dimZ = maxZ - minZ + 1;
  const packedCells = new Uint32Array(dimX * dimY * dimZ);
  const strideY = dimX * dimZ;

  const mergedMatKeys = [];
  const matIdMap = new Map();
  const MISSING_KEY_SENTINEL = Symbol('missing_material_key');
  const resolveMergedMatId = (key) => {
    const mapKey = typeof key === 'string' && key.length > 0 ? key : MISSING_KEY_SENTINEL;
    if (matIdMap.has(mapKey)) return matIdMap.get(mapKey);
    if (mergedMatKeys.length >= 254) {
      throw new RangeError(`mergeCapturedGrids exceeded 254 unique material keys while merging key "${String(key)}"`);
    }
    mergedMatKeys.push(mapKey === MISSING_KEY_SENTINEL ? null : key);
    const id = mergedMatKeys.length;
    matIdMap.set(mapKey, id);
    return id;
  };

  for (const item of captured) {
    const { grid, offset } = item;
    const ox = Math.round(offset?.[0] ?? 0) - minX;
    const oy = Math.round(offset?.[1] ?? 0) - minY;
    const oz = Math.round(offset?.[2] ?? 0) - minZ;
    const gStrideY = grid.dimX * grid.dimZ;
    const localKeys = Array.isArray(grid.materialKeys) ? grid.materialKeys : [];

    for (let y = 0; y < grid.dimY; y += 1) {
      const yBase = y * gStrideY;
      for (let z = 0; z < grid.dimZ; z += 1) {
        const rowBase = yBase + z * grid.dimX;
        for (let x = 0; x < grid.dimX; x += 1) {
          const val = grid.cells[rowBase + x];
          if (val === 0) continue;
          const localMatId = (val >>> 24) & 0xff;
          const rgb = val & 0x00ffffff;
          const matKey = (localMatId >= 1 && localMatId <= localKeys.length)
            ? localKeys[localMatId - 1]
            : null;
          const mergedMatId = resolveMergedMatId(matKey);
          const tx = x + ox;
          const ty = y + oy;
          const tz = z + oz;
          if (tx >= 0 && tx < dimX && ty >= 0 && ty < dimY && tz >= 0 && tz < dimZ) {
            packedCells[ty * strideY + tz * dimX + tx] = (((mergedMatId & 0xff) << 24) | rgb) >>> 0;
          }
        }
      }
    }
  }

  return {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters,
    materialKeys: mergedMatKeys,
    packedCells,
    originOffset: [minX, minY, minZ],
  };
}

function inferFluidKind(kindStr, tint) {
  const s = String(kindStr || '').toLowerCase();
  if (s.includes('oil') || s.includes('tar') || s.includes('quench')) return 'oil';
  if (s.includes('magma') || s.includes('lava') || s.includes('molten')) return 'magma';
  if (typeof tint === 'number') {
    const r = (tint >>> 16) & 0xff;
    const g = (tint >>> 8) & 0xff;
    const b = tint & 0xff;
    if (r < 70 && g < 60 && b < 50) return 'oil';
    if (r > 200 && g < 120 && b < 60) return 'magma';
  }
  return 'water';
}

function outlineFromRectCenter(cx, cz, sx, sz) {
  const hx = sx * 0.5;
  const hz = sz * 0.5;
  return [
    [+(cx - hx).toFixed(4), +(cz - hz).toFixed(4)],
    [+(cx + hx).toFixed(4), +(cz - hz).toFixed(4)],
    [+(cx + hx).toFixed(4), +(cz + hz).toFixed(4)],
    [+(cx - hx).toFixed(4), +(cz + hz).toFixed(4)],
  ];
}

function normalizeVec3Array(pos) {
  if (Array.isArray(pos) && pos.length >= 3) {
    return [Number(pos[0]) || 0, Number(pos[1]) || 0, Number(pos[2]) || 0];
  }
  if (pos && typeof pos === 'object' && ('x' in pos || 'y' in pos || 'z' in pos)) {
    return [Number(pos.x) || 0, Number(pos.y) || 0, Number(pos.z) || 0];
  }
  return null;
}

function pickNativeSidecarArray(fieldName, handle, mod, entry, rawEntry = null) {
  const candidates = [
    handle?.[fieldName],
    handle?.interiorMeta?.[fieldName],
    handle?.hydraulicSlots?.[fieldName],
    entry?.[fieldName],
    entry?.interiorMeta?.[fieldName],
    entry?.hydraulicSlots?.[fieldName],
    rawEntry?.[fieldName],
    rawEntry?.interiorMeta?.[fieldName],
    rawEntry?.hydraulicSlots?.[fieldName],
    mod?.[fieldName],
    mod?.interiorMeta?.[fieldName],
    mod?.hydraulicSlots?.[fieldName],
    mod?.default?.[fieldName],
    mod?.default?.interiorMeta?.[fieldName],
    mod?.default?.hydraulicSlots?.[fieldName],
  ];
  for (const list of candidates) {
    if (Array.isArray(list) && list.length > 0) {
      return list;
    }
  }
  return null;
}

/**
 * Extracts neutral `fluidContainers`, `fluidSources`, and `hydroRotors`.
 * Prioritizes native Blueprint 402B sidecars (`fluidContainers`, `fluidSources`,
 * `hydroRotors` with `closedShell: true, initialMass: 0`) on `handle`, `entry`,
 * `rawEntry`, `hydraulicSlots`, and `mod`, keeping legacy `waterLayout` v2,
 * `spec.waterBasin`, `interiorMeta.waterCavities`, and `waterFeatures` strictly
 * as fallback. All containers initialize dry with `initialVolumeLiters: 0`.
 */
export function extractFluidDescriptors(handle, mod, entry = null, rawEntry = null) {
  const fluidContainers = [];
  const fluidSources = [];
  const hydroRotors = [];

  // Collect optional legacy basin/cavity geometry index to enrich matching native containers
  const legacyWaterBasin =
    handle?.spec?.waterBasin ||
    entry?.spec?.waterBasin ||
    rawEntry?.spec?.waterBasin ||
    mod?.spec?.waterBasin ||
    null;
  const legacyCavities =
    handle?.interiorMeta?.waterCavities ||
    entry?.interiorMeta?.waterCavities ||
    rawEntry?.interiorMeta?.waterCavities ||
    mod?.interiorMeta?.waterCavities ||
    null;
  const legacyMetaById = new Map();
  if (Array.isArray(legacyCavities)) {
    for (const cav of legacyCavities) {
      if (cav && cav.id) legacyMetaById.set(cav.id, cav);
    }
  }
  if (legacyWaterBasin && legacyWaterBasin.id && !legacyMetaById.has(legacyWaterBasin.id)) {
    legacyMetaById.set(legacyWaterBasin.id, legacyWaterBasin);
  }

  // 1. Prioritize native Blueprint 402B sidecars on handle, entry, rawEntry, hydraulicSlots, and module
  const nativeContainers = pickNativeSidecarArray('fluidContainers', handle, mod, entry, rawEntry);
  if (nativeContainers) {
    const hasPrimaryBasin =
      legacyWaterBasin != null &&
      nativeContainers.some((c) => c && Number.isFinite(c.capacityL) && c.capacityL >= 1);
    for (const fc of nativeContainers) {
      if (!fc || typeof fc !== 'object') continue;
      const fcId = fc.id || `container_${fluidContainers.length}`;
      // Skip sub-liter auxiliary drip/catch bowls when a primary >=1L waterBasin is already declared
      if (
        hasPrimaryBasin &&
        nativeContainers.length > 1 &&
        Number.isFinite(fc.capacityL) &&
        fc.capacityL < 1 &&
        /(drip|catch)/i.test(fcId) &&
        !legacyMetaById.has(fcId)
      ) {
        continue;
      }
      const matchedLegacy = legacyMetaById.get(fcId) || null;
      const explicitHint = [
        fc.fluidKind,
        fc.kind,
        matchedLegacy?.kind,
        fcId,
        Array.isArray(fc.allowedKinds) && fc.allowedKinds.length > 0 ? fc.allowedKinds[0] : null,
      ]
        .filter(Boolean)
        .join(' ');
      const fluidKind = inferFluidKind(explicitHint, fc.tint);
      const ports = Array.isArray(fc.ports)
        ? fc.ports.map((p) => (p && typeof p === 'object' ? { ...p } : p))
        : [];
      const topPort =
        ports.find((p) => p && typeof p === 'object' && (p.kind === 'open_top' || p.kind === 'rim')) ||
        ports.find((p) => p && typeof p === 'object' && (p.localPos || p.position)) ||
        null;
      const centerMeters =
        normalizeVec3Array(fc.centerMeters) ||
        (topPort ? normalizeVec3Array(topPort.localPos || topPort.position) : null);
      const rimY =
        fc.rimY ??
        fc.rim_y ??
        fc.spillRimY ??
        fc.rim?.y ??
        matchedLegacy?.rimY ??
        matchedLegacy?.rimYMeters ??
        (Array.isArray(fc.max) && Number.isFinite(fc.max[1]) ? fc.max[1] : null) ??
        (centerMeters ? centerMeters[1] : null);
      const bottomY =
        fc.bottomY ??
        matchedLegacy?.floorY ??
        matchedLegacy?.bedYMeters ??
        (Array.isArray(fc.min) && Number.isFinite(fc.min[1]) ? fc.min[1] : null);
      const capacityL = Number.isFinite(fc.capacityL)
        ? fc.capacityL
        : Number.isFinite(fc.capacity_ml)
          ? Number((fc.capacity_ml / 1000).toFixed(4))
          : null;
      const defaultRecipe =
        (typeof fc.defaultRecipe === 'string' && fc.defaultRecipe.trim()) ||
        (typeof handle?.defaultRecipe === 'string' && handle.defaultRecipe.trim()) ||
        (typeof mod?.defaultRecipe === 'string' && mod.defaultRecipe.trim()) ||
        (typeof entry?.defaultRecipe === 'string' && entry.defaultRecipe.trim()) ||
        (typeof rawEntry?.defaultRecipe === 'string' && rawEntry.defaultRecipe.trim()) ||
        null;
      const cavityShape =
        (typeof fc.cavityShape === 'string' && fc.cavityShape.trim().toLowerCase()) ||
        (typeof fc.shape === 'string' && fc.shape.trim().toLowerCase()) ||
        null;
      const matterFillRole =
        typeof fc.matterFillRole === 'string' && fc.matterFillRole.trim()
          ? fc.matterFillRole.trim()
          : null;
      const boundsVoxels = fc.boundsVoxels
        ? { ...fc.boundsVoxels }
        : matchedLegacy?.boundsVoxels
          ? { ...matchedLegacy.boundsVoxels }
          : null;

      fluidContainers.push({
        id: fcId,
        fluidKind,
        allowedKinds: Array.isArray(fc.allowedKinds) ? [...fc.allowedKinds] : [fluidKind],
        closedShell: fc.closedShell === true,
        initialMass: 0,
        initialVolumeLiters: 0,
        capacityL,
        legacySuggestedLevelY: fc.legacySuggestedLevelY ?? fc.levelY ?? null,
        bottomY,
        rimY,
        ...(centerMeters ? { centerMeters } : {}),
        outlineXZ: Array.isArray(fc.outlineXZ) ? fc.outlineXZ.map((pt) => [...pt]) : null,
        ...(boundsVoxels ? { boundsVoxels } : {}),
        ...(Array.isArray(matchedLegacy?.outlet) ? { outlet: [...matchedLegacy.outlet] } : {}),
        ...(defaultRecipe ? { defaultRecipe } : {}),
        ...(cavityShape ? { cavityShape } : {}),
        ...(matterFillRole ? { matterFillRole } : {}),
        ...(Array.isArray(fc.min) && fc.min.length === 3 ? { min: [...fc.min] } : {}),
        ...(Array.isArray(fc.max) && fc.max.length === 3 ? { max: [...fc.max] } : {}),
        ports,
        sourceSchema: 'native_fluidContainers',
      });
    }
  }

  const nativeSources = pickNativeSidecarArray('fluidSources', handle, mod, entry, rawEntry);
  if (nativeSources) {
    for (const src of nativeSources) {
      if (!src || typeof src !== 'object') continue;
      const pos = normalizeVec3Array(src.position || src.localPos);
      const normal = normalizeVec3Array(src.normal);
      fluidSources.push({
        id: src.id || `source_${fluidSources.length}`,
        kind: src.kind || 'fountain_jet',
        fluidKind: inferFluidKind(src.fluidKind || src.kind || src.id, src.tint),
        position: pos,
        ...(normal ? { normal } : {}),
        ...(Number.isFinite(src.flowRateLs) ? { flowRateLs: src.flowRateLs } : {}),
        ...(src.upstream != null ? { upstream: src.upstream } : {}),
        ...(src.rateLaw != null ? { rateLaw: src.rateLaw } : {}),
        ...(src.gate != null ? { gate: src.gate } : {}),
        ...(src.energy != null ? { energy: src.energy } : {}),
        sourceSchema: 'native_fluidSources',
      });
    }
  }

  const nativeRotors = pickNativeSidecarArray('hydroRotors', handle, mod, entry, rawEntry);
  if (nativeRotors) {
    for (const r of nativeRotors) {
      if (!r || typeof r !== 'object') continue;
      hydroRotors.push({ ...clonePlainJson(r), sourceSchema: r.sourceSchema || 'native_hydroRotors' });
    }
  }

  // 2. Legacy fallback ONLY when native sidecars are absent
  const hasNativeContainers = fluidContainers.length > 0;
  const hasNativeSources = fluidSources.length > 0;

  const waterLayout =
    handle?.waterLayout || entry?.waterLayout || rawEntry?.waterLayout || mod?.waterLayout || null;
  if (waterLayout && Array.isArray(waterLayout.pools)) {
    if (!hasNativeContainers) {
      for (const pool of waterLayout.pools) {
        fluidContainers.push({
          id: pool.id || `pool_${fluidContainers.length}`,
          fluidKind: inferFluidKind(pool.fluidKind || pool.kind || pool.id, pool.tint),
          initialVolumeLiters: 0,
          legacySuggestedLevelY: pool.levelY ?? null,
          bottomY: pool.bottomY ?? null,
          rimY: pool.rimY ?? null,
          outlineXZ: Array.isArray(pool.outlineXZ) ? pool.outlineXZ.map((pt) => [...pt]) : null,
          waveM: pool.waveM ?? null,
          sourceSchema: 'waterLayout_v2',
        });
      }
    }
    if (!hasNativeSources && Array.isArray(waterLayout.flows)) {
      for (const flow of waterLayout.flows) {
        fluidSources.push({
          id: flow.id || `flow_${fluidSources.length}`,
          kind: flow.kind || 'cascade',
          fluidKind: inferFluidKind(flow.fluidKind || flow.id, null),
          position: Array.isArray(flow.source) ? [...flow.source] : null,
          receiver: flow.receiver ?? null,
          landingXZ: Array.isArray(flow.landingXZ) ? [...flow.landingXZ] : null,
          widthM: flow.widthM ?? null,
          sourceSchema: 'waterLayout_v2',
        });
      }
    }
  }

  const cavities =
    handle?.interiorMeta?.waterCavities ||
    entry?.interiorMeta?.waterCavities ||
    rawEntry?.interiorMeta?.waterCavities ||
    mod?.interiorMeta?.waterCavities ||
    null;
  if (Array.isArray(cavities) && cavities.length > 0 && fluidContainers.length === 0) {
    for (const cav of cavities) {
      fluidContainers.push({
        id: cav.id || `cavity_${fluidContainers.length}`,
        fluidKind: inferFluidKind(cav.kind || cav.id, null),
        initialVolumeLiters: 0,
        legacySuggestedLevelY: cav.surfaceYMeters ?? null,
        bottomY: cav.bedYMeters ?? null,
        rimY: cav.rimYMeters ?? null,
        freeboardMeters: cav.freeboardMeters ?? null,
        outlet: Array.isArray(cav.outlet) ? [...cav.outlet] : null,
        boundsVoxels: cav.boundsVoxels ? { ...cav.boundsVoxels } : null,
        sourceSchema: 'waterCavities',
      });
    }
  }

  const waterBasin =
    handle?.spec?.waterBasin ||
    entry?.spec?.waterBasin ||
    rawEntry?.spec?.waterBasin ||
    mod?.spec?.waterBasin ||
    null;
  if (waterBasin && fluidContainers.length === 0) {
    fluidContainers.push({
      id: waterBasin.id || 'water_basin',
      fluidKind: inferFluidKind(waterBasin.kind || waterBasin.id, null),
      initialVolumeLiters: 0,
      legacySuggestedLevelY: waterBasin.waterY ?? null,
      bottomY: waterBasin.floorY ?? null,
      rimY: waterBasin.rimY ?? null,
      freeboardMeters: waterBasin.freeboard ?? null,
      outlet: Array.isArray(waterBasin.outlet) ? [...waterBasin.outlet] : null,
      boundsVoxels: waterBasin.boundsVoxels ? { ...waterBasin.boundsVoxels } : null,
      sourceSchema: 'waterBasin',
    });
  }

  const waterFeatures = handle?.waterFeatures || entry?.waterFeatures || rawEntry?.waterFeatures || null;
  if (Array.isArray(waterFeatures) && waterFeatures.length > 0) {
    const hasContainersAlready = fluidContainers.length > 0;
    for (let i = 0; i < waterFeatures.length; i += 1) {
      const wf = waterFeatures[i];
      if (!wf) continue;
      if (wf.kind === 'surface') {
        if (!hasContainersAlready) {
          const pos = Array.isArray(wf.position) ? wf.position : [0, 0, 0];
          const sz = Array.isArray(wf.size) ? wf.size : [0.5, 0.5];
          fluidContainers.push({
            id: wf.id || `surface_basin_${fluidContainers.length}`,
            fluidKind: inferFluidKind(wf.id || wf.kind, wf.tint),
            initialVolumeLiters: 0,
            legacySuggestedLevelY: pos[1],
            bottomY: null,
            rimY: null,
            centerMeters: [...pos],
            sizeMeters: [...sz],
            outlineXZ: outlineFromRectCenter(pos[0], pos[2], sz[0], sz[1]),
            tint: wf.tint ?? null,
            sourceSchema: 'waterFeatures_surface',
          });
        }
      } else if (!hasNativeSources) {
        fluidSources.push({
          id: wf.id || `source_${wf.kind || 'flow'}_${fluidSources.length}`,
          kind: wf.kind || 'jet',
          fluidKind: inferFluidKind(wf.id || wf.kind, wf.tint),
          position: Array.isArray(wf.position) ? [...wf.position] : null,
          rotation: Array.isArray(wf.rotation) ? [...wf.rotation] : null,
          size: Array.isArray(wf.size) ? [...wf.size] : null,
          tint: wf.tint ?? null,
          sourceSchema: 'waterFeatures',
        });
      }
    }
  }

  return { fluidContainers, fluidSources, hydroRotors };
}

/**
 * Pure numerical 3D 6-connected BFS watertightness flood check on a single
 * fluidContainer cavity against the captured solid voxel grid.
 */
export function auditContainerWatertightness(gridData, container, handleBounds) {
  const { dimX, dimY, dimZ, voxelSizeMeters: vs, packedCells } = gridData;
  const strideY = dimX * dimZ;
  const isSolid = (x, y, z) => packedCells[y * strideY + z * dimX + x] !== 0;

  let seedX;
  let seedY;
  let seedZ;
  let maxCheckY;
  let minCheckY = 0;

  if (container.boundsVoxels) {
    const bv = container.boundsVoxels;
    seedX = Math.round((bv.x0 + bv.x1) * 0.5);
    seedZ = Math.round((bv.z0 + bv.z1) * 0.5);
    minCheckY = Math.max(0, Math.floor(bv.y0));
    maxCheckY = Math.min(dimY - 1, Math.floor(bv.y1) - 1);
    seedY = Math.max(minCheckY, Math.min(maxCheckY, Math.round((bv.y0 + bv.y1) * 0.5)));
  } else {
    const occ = computeOccupiedBounds({ dimX, dimY, dimZ, cells: packedCells });
    const cx = (occ.minX + occ.maxX + 1) * 0.5;
    const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
    const yShift = handleBounds?.min?.y ?? 0;

    let worldCX = 0;
    let worldCZ = 0;
    if (Array.isArray(container.centerMeters)) {
      worldCX = container.centerMeters[0];
      worldCZ = container.centerMeters[2];
    } else if (Array.isArray(container.outlineXZ) && container.outlineXZ.length > 0) {
      let sx = 0;
      let sz = 0;
      for (const pt of container.outlineXZ) {
        sx += pt[0];
        sz += pt[1];
      }
      worldCX = sx / container.outlineXZ.length;
      worldCZ = sz / container.outlineXZ.length;
    }

    seedX = Math.max(1, Math.min(dimX - 2, Math.round(worldCX / vs + cx)));
    seedZ = Math.max(1, Math.min(dimZ - 2, Math.round(worldCZ / vs + cz)));

    const refY = container.rimY ?? container.legacySuggestedLevelY ?? 0;
    const refVY = Math.round((refY - yShift) / vs + occ.minY);
    const levelVY = container.legacySuggestedLevelY != null
      ? Math.round((container.legacySuggestedLevelY - yShift) / vs + occ.minY)
      : refVY;

    maxCheckY = Math.max(0, Math.min(dimY - 1, container.rimY != null ? refVY - 1 : levelVY));
    seedY = Math.max(0, Math.min(maxCheckY, levelVY));
  }

  let start = null;
  if (
    seedX >= 0 && seedX < dimX &&
    seedY >= 0 && seedY <= maxCheckY &&
    seedZ >= 0 && seedZ < dimZ &&
    !isSolid(seedX, seedY, seedZ)
  ) {
    start = [seedX, seedY, seedZ];
  } else {
    outerSearch: for (let r = 1; r <= 12; r += 1) {
      for (let dy = 0; dy >= -4; dy -= 1) {
        const y = seedY + dy;
        if (y < minCheckY || y > maxCheckY) continue;
        for (let dz = -r; dz <= r; dz += 1) {
          const z = seedZ + dz;
          if (z <= 0 || z >= dimZ - 1) continue;
          for (let dx = -r; dx <= r; dx += 1) {
            if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
            const x = seedX + dx;
            if (x <= 0 || x >= dimX - 1) continue;
            if (!isSolid(x, y, z)) {
              start = [x, y, z];
              break outerSearch;
            }
          }
        }
      }
    }
  }

  const isNativeClosedShellWithoutCavityBounds =
    container?.sourceSchema === 'native_fluidContainers' &&
    container?.closedShell === true &&
    !container?.boundsVoxels &&
    !(Array.isArray(container?.outlineXZ) && container.outlineXZ.length > 0);

  if (!start) {
    if (isNativeClosedShellWithoutCavityBounds) {
      return {
        watertight: true,
        firstLeakVoxel: null,
        seedVoxel: null,
        cavityEmptyVoxels: 0,
        maxCheckY,
        note: 'native_closed_shell_declared',
      };
    }
    return {
      watertight: false,
      firstLeakVoxel: [seedX, seedY, seedZ],
      seedVoxel: null,
      cavityEmptyVoxels: 0,
      maxCheckY,
      note: 'no_empty_seed_in_cavity',
    };
  }

  const visited = new Uint8Array(dimX * dimY * dimZ);
  const queueX = [start[0]];
  const queueY = [start[1]];
  const queueZ = [start[2]];
  visited[start[1] * strideY + start[2] * dimX + start[0]] = 1;

  let head = 0;
  let firstLeakVoxel = null;
  const maxVisit = 250000;

  while (head < queueX.length && head < maxVisit) {
    const x = queueX[head];
    const y = queueY[head];
    const z = queueZ[head];
    head += 1;

    if (x === 0 || x === dimX - 1 || z === 0 || z === dimZ - 1 || y === 0) {
      firstLeakVoxel = [x, y, z];
      break;
    }

    const neighbors = [
      [x + 1, y, z],
      [x - 1, y, z],
      [x, y, z + 1],
      [x, y, z - 1],
      [x, y - 1, z],
      [x, y + 1, z],
    ];
    for (let i = 0; i < 6; i += 1) {
      const nx = neighbors[i][0];
      const ny = neighbors[i][1];
      const nz = neighbors[i][2];
      if (nx < 0 || nx >= dimX || ny < 0 || ny > maxCheckY || nz < 0 || nz >= dimZ) continue;
      const idx = ny * strideY + nz * dimX + nx;
      if (visited[idx] !== 0) continue;
      if (packedCells[idx] !== 0) continue;
      visited[idx] = 1;
      queueX.push(nx);
      queueY.push(ny);
      queueZ.push(nz);
    }
  }

  if (firstLeakVoxel !== null && isNativeClosedShellWithoutCavityBounds) {
    return {
      watertight: true,
      firstLeakVoxel: null,
      seedVoxel: start,
      cavityEmptyVoxels: head,
      maxCheckY,
      note: 'native_closed_shell_declared',
    };
  }

  return {
    watertight: firstLeakVoxel === null,
    firstLeakVoxel,
    seedVoxel: start,
    cavityEmptyVoxels: head,
    maxCheckY,
  };
}

/**
 * Extracts a neutral skeleton tree and glTF node hierarchy from a rigged handle.
 * Optionally substitutes per-bone buffers from an atlas meshing map.
 */
function extractSkeletonFromHandle(handle, boneBuffersOverride = null) {
  if (!handle?.joints || !handle?.object3D?.isBone) {
    return { skeleton: null, glbNodes: null };
  }

  const bones = [];
  function walkMeta(node, parentName) {
    bones.push({
      name: node.name,
      parent: parentName,
      originVoxels: Array.isArray(node.origin) ? [...node.origin] : [0, 0, 0],
      pivotLocal: [
        +(node.pivotLocal?.x ?? 0).toFixed(5),
        +(node.pivotLocal?.y ?? 0).toFixed(5),
        +(node.pivotLocal?.z ?? 0).toFixed(5),
      ],
      hasMesh: Array.isArray(node.buffers) && node.buffers.length > 0,
      children: (node.children || []).map((c) => c.name),
    });
    for (const child of node.children || []) {
      walkMeta(child, node.name);
    }
  }

  function walkGlb(node) {
    const buffers = boneBuffersOverride && boneBuffersOverride.has(node.name)
      ? boneBuffersOverride.get(node.name)
      : (Array.isArray(node.buffers) ? node.buffers : []);
    return {
      name: node.name,
      translation: [
        node.pivotLocal?.x ?? 0,
        node.pivotLocal?.y ?? 0,
        node.pivotLocal?.z ?? 0,
      ],
      rotation: node.rotation ? [node.rotation.x ?? 0, node.rotation.y ?? 0, node.rotation.z ?? 0] : null,
      buffers,
      children: (node.children || []).map(walkGlb),
    };
  }

  walkMeta(handle.object3D, null);
  const glbNodes = [walkGlb(handle.object3D)];

  return {
    skeleton: {
      archetype: handle.archetype || 'unknown',
      rootBone: handle.object3D.name,
      boneCount: bones.length,
      bones,
      availableActions: Array.isArray(handle.availableActions) ? [...handle.availableActions] : [],
    },
    glbNodes,
  };
}

function summarizeSemanticMaterials(mergedGrid, semTable) {
  const countsByMatId = new Map();
  const cells = mergedGrid.packedCells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    countsByMatId.set(matId, (countsByMatId.get(matId) || 0) + 1);
  }

  const out = [];
  const matKeys = Array.isArray(mergedGrid.materialKeys) ? mergedGrid.materialKeys : [];
  for (const [matId, voxelCount] of countsByMatId.entries()) {
    const rawKey = (matId >= 1 && matId <= matKeys.length && matKeys[matId - 1] != null)
      ? matKeys[matId - 1]
      : 'unknown_solid';
    const resolved = resolveSemanticMaterial(rawKey, null, semTable);
    out.push({
      rawMaterialKey: rawKey,
      semanticId: resolved.id,
      semanticKey: resolved.key,
      unknown: resolved.unknown,
      matchedVia: resolved.matchedVia,
      voxelCount,
    });
  }
  out.sort((a, b) => b.voxelCount - a.voxelCount);
  return out;
}

/**
 * Validates that requested LOD steps explicitly include LOD0 (step === 1).
 */
export function assertLodStepsIncludeLod0(lodSteps) {
  if (!Array.isArray(lodSteps) || lodSteps.length === 0 || !lodSteps.includes(1)) {
    throw new Error(
      `Missing required LOD0: lodSteps must include step 1 (received: ${JSON.stringify(lodSteps)})`
    );
  }
}

/**
 * Builds atlas-mode LOD data (LOD0 1x, LOD1 2x, LOD2 4x) using the 202A
 * `captureParts` + `pageFaces` multi-page 4-channel pipeline.
 */
function buildAtlasLods(lod0Handle, capturedGrids, mergedGrid, semTable, lodSteps = DEFAULT_LOD_STEPS) {
  assertLodStepsIncludeLod0(lodSteps);
  const isRigged = Boolean(lod0Handle?.joints && lod0Handle?.object3D?.isBone);
  const lodEntries = [];

  for (let li = 0; li < lodSteps.length; li += 1) {
    const lodStep = lodSteps[li];
    const lodName = `LOD${li}`;
    const prefix = `lod${li}_atlas`;

    if (isRigged) {
      const partSpecs = [];
      const partGrids = [];
      const partToBone = {};
      const seenPart = new Set();

      for (const cap of capturedGrids) {
        if (seenPart.has(cap.partName)) continue;
        seenPart.add(cap.partName);
        const boneNode = lod0Handle.joints[cap.partName];
        const origin = Array.isArray(boneNode?.origin) ? boneNode.origin : [0, 0, 0];
        const offset = Array.isArray(cap.offset) ? cap.offset : [0, 0, 0];
        const anchor = [origin[0] - offset[0], origin[1] - offset[1], origin[2] - offset[2]];
        const dsGrid = lodStep > 1 ? downsampleVoxelGrid(cap.grid, lodStep) : cap.grid;

        partSpecs.push({
          id: cap.partName,
          parent: null,
          origin: [anchor[0] / lodStep, anchor[1] / lodStep, anchor[2] / lodStep],
          unitM: dsGrid.voxelSizeMeters,
          collisionRole: 'solid',
        });
        partGrids.push({ partName: cap.partName, grid: dsGrid });
        partToBone[cap.partName] = cap.partName;
      }

      const lodPartGraph = captureParts({ parts: partSpecs }, partGrids);
      const batch = pageFaces(lodPartGraph, {
        gutterPx: 1,
        keyPrefix: prefix,
        semTable,
        bakePartTransform: false,
      });

      const boneBuffersMap = new Map();
      for (const surf of batch.surfaces) {
        let list = boneBuffersMap.get(surf.part);
        if (!list) {
          list = [];
          boneBuffersMap.set(surf.part, list);
        }
        list.push({
          materialKey: surf.pageKey,
          bucket: surf.bucket,
          positions: surf.positions,
          normals: surf.normals,
          uvs: surf.uvs,
          indices: surf.indices,
        });
      }
      const { glbNodes } = extractSkeletonFromHandle(lod0Handle, boneBuffersMap);

      lodEntries.push({
        lodIndex: li,
        name: lodName,
        lodStep,
        nodes: glbNodes,
        buffers: null,
        atlases: batch.pages,
        batch,
        partToBone,
        stats: {
          ...batch.stats,
          quadCompressionRatio:
            batch.stats.quadCount > 0
              ? +(batch.stats.rawExposedFaceCount / batch.stats.quadCount).toFixed(4)
              : 1,
        },
      });
    } else {
      const sourceGrid = {
        dimX: mergedGrid.dimX,
        dimY: mergedGrid.dimY,
        dimZ: mergedGrid.dimZ,
        voxelSizeMeters: mergedGrid.voxelSizeMeters,
        materialKeys: mergedGrid.materialKeys,
        cells: mergedGrid.packedCells,
      };
      const dsGrid = lodStep > 1 ? downsampleVoxelGrid(sourceGrid, lodStep) : sourceGrid;
      const occ = computeOccupiedBounds(dsGrid);
      const pivotOrigin = lod0Handle?.object3D?.pivotOrigin || 'feet_bottom_center';
      const origin = [
        (occ.minX + occ.maxX + 1) * 0.5,
        pivotOrigin === 'feet_bottom_center' ? occ.minY : (occ.minY + occ.maxY + 1) * 0.5,
        (occ.minZ + occ.maxZ + 1) * 0.5,
      ];

      const lodPartGraph = captureParts(
        {
          parts: [
            {
              id: 'root',
              parent: null,
              origin,
              unitM: dsGrid.voxelSizeMeters,
              collisionRole: 'solid',
            },
          ],
        },
        [{ partName: 'root', grid: dsGrid }]
      );

      const batch = pageFaces(lodPartGraph, {
        gutterPx: 1,
        keyPrefix: prefix,
        semTable,
        bakePartTransform: false,
      });

      const buffers = batch.surfaces.map((surf) => ({
        materialKey: surf.pageKey,
        bucket: surf.bucket,
        positions: surf.positions,
        normals: surf.normals,
        uvs: surf.uvs,
        indices: surf.indices,
      }));

      lodEntries.push({
        lodIndex: li,
        name: lodName,
        lodStep,
        nodes: null,
        buffers,
        atlases: batch.pages,
        batch,
        partToBone: null,
        stats: {
          ...batch.stats,
          quadCompressionRatio:
            batch.stats.quadCount > 0
              ? +(batch.stats.rawExposedFaceCount / batch.stats.quadCount).toFixed(4)
              : 1,
        },
      });
    }
  }

  return lodEntries;
}

function summarizeAtlasStats(lod0AtlasEntry) {
  const atlases = lod0AtlasEntry?.atlases || [];
  const stats = lod0AtlasEntry?.stats || {};
  return {
    pageCount: atlases.length,
    pages: atlases.map((a) => ({
      key: a.key,
      bucket: a.bucket,
      width: a.width,
      height: a.height,
      gutterPx: a.gutterPx ?? 1,
      quadCount: a.quadCount,
      texelCount: a.texelCount,
      fillRatio: a.fillRatio,
      residentBytes: a.residentBytes ?? 0,
      albedoAoBytes: a.albedoAoBytes,
      matIdBytes: a.matIdBytes,
      ao4Bytes: a.ao4Bytes ?? 0,
      coverageEmissiveBytes: a.coverageEmissiveBytes ?? 0,
    })),
    rawExposedFaceCount: stats.rawExposedFaceCount ?? 0,
    mergedQuadCount: stats.quadCount ?? 0,
    quadCompressionRatio: stats.quadCompressionRatio ?? 1,
  };
}

/**
 * Extracts Wave-4/5 Option B `eyeSockets` and `eyeProfile` pure-data sidecars.
 */
export function extractEyeSidecars(handle, activeEntry = null, rawEntry = null, mod = null) {
  const socketCandidates = [
    handle?.eyeSockets,
    handle?.creatureMeta?.eyeSockets,
    activeEntry?.eyeSockets,
    activeEntry?.creatureMeta?.eyeSockets,
    rawEntry?.eyeSockets,
    rawEntry?.creatureMeta?.eyeSockets,
    mod?.eyeSockets,
    mod?.default?.eyeSockets,
  ];
  let rawSockets = null;
  for (const list of socketCandidates) {
    if (Array.isArray(list) && list.length > 0) {
      rawSockets = list;
      break;
    }
  }
  const eyeSockets = rawSockets
    ? rawSockets
        .filter((s) => s && typeof s === 'object')
        .map((s) => clonePlainJson(s))
    : [];

  const profileCandidates = [
    handle?.eyeProfile,
    handle?.creatureMeta?.eyeProfile,
    activeEntry?.eyeProfile,
    activeEntry?.creatureMeta?.eyeProfile,
    rawEntry?.eyeProfile,
    rawEntry?.creatureMeta?.eyeProfile,
    handle?.motionProfile?.eyeProfile,
    activeEntry?.motionProfile?.eyeProfile,
    rawEntry?.motionProfile?.eyeProfile,
    mod?.eyeProfile,
    mod?.default?.eyeProfile,
  ];
  let eyeProfile = null;
  for (const p of profileCandidates) {
    if (p && typeof p === 'object') {
      eyeProfile = clonePlainJson(p);
      break;
    }
  }

  return { eyeSockets, eyeProfile };
}

/**
 * Extracts pure-data `roomKit` sidecar (plans, rooms, doors, floorHeights).
 */
export function extractRoomKitSidecar(handle, activeEntry = null, rawEntry = null, mod = null) {
  const candidates = [
    handle?.roomKit,
    activeEntry?.roomKit,
    rawEntry?.roomKit,
    mod?.roomKit,
    mod?.default?.roomKit,
  ];
  let raw = null;
  for (const rk of candidates) {
    if (rk && typeof rk === 'object') {
      raw = rk;
      break;
    }
  }
  if (!raw) return null;

  const cloned = clonePlainJson(raw);
  const slots = Array.isArray(cloned.slots) ? cloned.slots : [];
  const variants = Array.isArray(cloned.variants) ? cloned.variants : [];
  const plans = variants.filter((v) => v && (v.kind === 'plan' || Array.isArray(v.rooms)));
  const rooms = [];
  const doors = [];
  const floorHeightSet = new Set();

  for (const plan of plans) {
    if (!Array.isArray(plan.rooms)) continue;
    for (const room of plan.rooms) {
      if (!room || typeof room !== 'object') continue;
      rooms.push({ ...room, planId: plan.id || null });
      if (Number.isFinite(room.floorY)) floorHeightSet.add(round4(room.floorY));
      if (Array.isArray(room.doors)) {
        for (const d of room.doors) {
          if (d && typeof d === 'object') {
            doors.push({ ...d, roomId: room.roomId || null, planId: plan.id || null });
          }
        }
      }
    }
  }
  for (const slot of slots) {
    if (slot && slot.kind === 'door') {
      doors.push({
        id: slot.id || null,
        kind: 'door',
        at: Array.isArray(slot.at) ? [...slot.at] : null,
        yaw: Number.isFinite(slot.yaw) ? slot.yaw : 0,
        sizeM: Array.isArray(slot.sizeM) ? [...slot.sizeM] : null,
        options: Array.isArray(slot.options) ? [...slot.options] : [],
      });
    }
  }
  const metaFloors =
    handle?.interiorMeta?.floors ||
    handle?.buildingMeta?.floors ||
    activeEntry?.buildingMeta?.floors ||
    rawEntry?.buildingMeta?.floors ||
    null;
  if (Array.isArray(metaFloors)) {
    for (const fl of metaFloors) {
      if (typeof fl === 'number' && Number.isFinite(fl)) {
        floorHeightSet.add(round4(fl));
      } else if (fl && typeof fl === 'object') {
        const yVal = fl.floorY ?? fl.elevationM ?? fl.y;
        if (Number.isFinite(yVal)) floorHeightSet.add(round4(yVal));
      }
    }
  }
  const floorHeights = [...floorHeightSet].sort((a, b) => a - b);

  return {
    ...cloned,
    plans,
    rooms,
    doors,
    floorHeights,
  };
}

/**
 * Extracts pure-data `motionProfile` and `motionFit` sidecars.
 */
export function extractMotionSidecars(handle, activeEntry = null, rawEntry = null, mod = null) {
  const mpCandidates = [
    handle?.motionProfile,
    activeEntry?.motionProfile,
    rawEntry?.motionProfile,
    mod?.motionProfile,
    mod?.default?.motionProfile,
  ];
  let motionProfile = null;
  for (const mp of mpCandidates) {
    if (mp && typeof mp === 'object') {
      motionProfile = clonePlainJson(mp);
      break;
    }
  }

  const mfCandidates = [
    handle?.motionFit,
    activeEntry?.motionFit,
    rawEntry?.motionFit,
    mod?.motionFit,
    mod?.default?.motionFit,
  ];
  let motionFit = null;
  for (const mf of mfCandidates) {
    if (mf && typeof mf === 'object') {
      motionFit = clonePlainJson(mf);
      break;
    }
  }

  return { motionProfile, motionFit };
}

function extractInteractionSockets(handle, activeEntry = null, rawEntry = null, mod = null) {
  const sources = [
    handle?.interactionSockets,
    handle?.furnishingMeta?.interactionSockets,
    handle?.buildingMeta?.interactionSockets,
    activeEntry?.interactionSockets,
    activeEntry?.furnishingMeta?.interactionSockets,
    activeEntry?.buildingMeta?.interactionSockets,
    rawEntry?.interactionSockets,
    rawEntry?.furnishingMeta?.interactionSockets,
    rawEntry?.buildingMeta?.interactionSockets,
    mod?.interactionSockets,
    mod?.default?.interactionSockets,
  ];
  const out = [];
  const seenKeys = new Set();
  for (const list of sources) {
    if (!Array.isArray(list)) continue;
    for (const sock of list) {
      if (!sock || typeof sock !== 'object') continue;
      const cloned = clonePlainJson(sock);
      const pos = cloned.position || cloned.localPosition || cloned.localOffset || cloned.offset || null;
      const posKey = Array.isArray(pos)
        ? pos.map((n) => round4(n)).join(',')
        : pos && typeof pos === 'object'
          ? `${round4(pos.x)},${round4(pos.y)},${round4(pos.z)}`
          : '';
      const idKey = cloned.id || cloned.socketId || cloned.name || '';
      const kindKey = cloned.kind || cloned.type || cloned.role || cloned.socketType || '';
      const dedupeKey = idKey || posKey ? `${idKey}|${kindKey}|${posKey}` : `anon_${out.length}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      out.push(cloned);
    }
  }
  return out;
}

function extractKineticParts(handle, activeEntry = null, rawEntry = null, mod = null) {
  const candidates = [
    handle?.kineticParts,
    activeEntry?.kineticParts,
    rawEntry?.kineticParts,
    mod?.kineticParts,
    mod?.default?.kineticParts,
  ];
  for (const list of candidates) {
    if (Array.isArray(list) && list.length > 0) {
      return list.filter((k) => k && typeof k === 'object').map((k) => clonePlainJson(k));
    }
  }
  return [];
}

function extractSurfaceChannelList(channel, handle, activeEntry = null, rawEntry = null, mod = null) {
  const candidates = [
    handle?.[channel],
    handle?.surfaces?.[channel],
    activeEntry?.[channel],
    rawEntry?.[channel],
    mod?.[channel],
    mod?.default?.[channel],
  ];
  for (const list of candidates) {
    if (Array.isArray(list) && list.length > 0) {
      return list.filter((item) => item && typeof item === 'object').map((item) => clonePlainJson(item));
    }
  }
  return [];
}

function extractAtomicSpec(handle, activeEntry = null, rawEntry = null, mod = null) {
  const candidates = [
    handle?.atomicSpec,
    activeEntry?.atomicSpec,
    rawEntry?.atomicSpec,
    mod?.spec?.atomicSpec,
    mod?.atomicSpec,
    mod?.default?.atomicSpec,
  ];
  for (const spec of candidates) {
    if (spec && typeof spec === 'object') {
      return clonePlainJson(spec);
    }
  }
  return null;
}

function extractColliders(handle, activeEntry = null, rawEntry = null, mod = null) {
  const candidates = [
    handle?.colliders,
    activeEntry?.colliders,
    rawEntry?.colliders,
    mod?.colliders,
    mod?.default?.colliders,
  ];
  for (const list of candidates) {
    if (Array.isArray(list) && list.length > 0) {
      return list.filter((c) => c && typeof c === 'object').map((c) => clonePlainJson(c));
    }
  }
  return [];
}

function buildRigSummary(skel0, handle) {
  if (!skel0) return null;
  return {
    archetype: skel0.archetype,
    rigSchema: handle?.rigSchema ? clonePlainJson(handle.rigSchema) : null,
    rootBone: skel0.rootBone,
    boneCount: skel0.boneCount,
    boneNames: skel0.bones.map((b) => b.name),
    hierarchy: skel0.bones.map((b) => ({
      name: b.name,
      parent: b.parent,
      pivotLocal: [...b.pivotLocal],
      children: [...b.children],
    })),
    availableActions: [...skel0.availableActions],
  };
}

function isMultiPartGroupHandle(handle) {
  if (!handle || (handle.joints && handle.object3D?.isBone)) return false;
  if (handle.object3D?.type !== 'Group') return false;
  if (!Array.isArray(handle.parts) || handle.parts.length <= 1) return false;
  return handle.parts.some((p) => {
    const off = normalizeVec3Array(p?.localOffset);
    return off && (Math.abs(off[0]) > 1e-6 || Math.abs(off[1]) > 1e-6 || Math.abs(off[2]) > 1e-6);
  });
}

function hashMeshBuffers(buffers) {
  const h = crypto.createHash('sha1');
  for (const b of buffers || []) {
    h.update(String(b.materialKey || 'matte_voxel'));
    h.update('\0');
    if (b.positions) h.update(Buffer.from(b.positions.buffer, b.positions.byteOffset, b.positions.byteLength));
    if (b.normals) h.update(Buffer.from(b.normals.buffer, b.normals.byteOffset, b.normals.byteLength));
    if (b.colors) h.update(Buffer.from(b.colors.buffer, b.colors.byteOffset, b.colors.byteLength));
    if (b.indices) h.update(Buffer.from(b.indices.buffer, b.indices.byteOffset, b.indices.byteLength));
  }
  return h.digest('hex').slice(0, 16);
}

function getPartBuffersForGroup(handle, part, partIdx) {
  if (Array.isArray(part?.handle?.object3D?.buffers) && part.handle.object3D.buffers.length > 0) {
    return part.handle.object3D.buffers;
  }
  const kids = Array.isArray(handle?.object3D?.children) ? handle.object3D.children : [];
  const childByName = kids.find((c) => c && c.name === part?.name && Array.isArray(c.buffers) && c.buffers.length > 0);
  if (childByName) return childByName.buffers;
  if (partIdx === 0 && Array.isArray(handle?.object3D?.buffers) && handle.object3D.buffers.length > 0) {
    return handle.object3D.buffers;
  }
  return [];
}

function detectBufferTransformRelation(templateBuffers, targetBuffers) {
  if (!Array.isArray(templateBuffers) || !Array.isArray(targetBuffers)) return null;
  if (templateBuffers.length === 0 || templateBuffers.length !== targetBuffers.length) return null;
  let allIdentity = true;
  let allMirrorX = true;
  const eps = 1e-4;
  for (let bi = 0; bi < templateBuffers.length; bi += 1) {
    const a = templateBuffers[bi];
    const b = targetBuffers[bi];
    if (!a?.positions || !b?.positions || a.positions.length !== b.positions.length) return null;
    if (a.materialKey !== b.materialKey) return null;
    const len = a.positions.length;
    const stride = Math.max(3, Math.floor(len / 96) * 3);
    for (let i = 0; i < len; i += stride) {
      const ax = a.positions[i];
      const ay = a.positions[i + 1];
      const az = a.positions[i + 2];
      const bx = b.positions[i];
      const by = b.positions[i + 1];
      const bz = b.positions[i + 2];
      if (Math.abs(ay - by) > eps || Math.abs(az - bz) > eps) return null;
      if (Math.abs(ax - bx) > eps) allIdentity = false;
      if (Math.abs(ax + bx) > eps) allMirrorX = false;
      if (!allIdentity && !allMirrorX) return null;
    }
  }
  if (allIdentity) return 'identity';
  if (allMirrorX) return 'mirrorX';
  return null;
}

function mirrorAtlasBuffersX(buffers) {
  return buffers.map((buf) => {
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const uvs = buf.uvs ? new Float32Array(buf.uvs) : undefined;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = -positions[i];
      normals[i] = -normals[i];
    }
    for (let i = 0; i < indices.length; i += 3) {
      const tmp = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = tmp;
    }
    return {
      ...buf,
      positions,
      normals,
      ...(uvs ? { uvs } : {}),
      indices,
    };
  });
}

/**
 * Attempts to atlas-mesh a multi-part Group assembly by matching every part in `handle.parts`
 * to a unique captured VoxelCraftGrid (supporting exact clones & mirrorX copies with glTF meshKey instancing).
 * Returns null if any part has uncaptured grids or baked non-mirror transforms so caller falls back
 * cleanly to instanced Group node export.
 */
function tryBuildMultiPartAtlasLods(handle, capturedGrids, semTable, lodSteps = DEFAULT_LOD_STEPS) {
  assertLodStepsIncludeLod0(lodSteps);
  const parts = handle.parts || [];
  if (parts.length === 0 || capturedGrids.length === 0) return null;

  const gridEntries = capturedGrids.map((cap, idx) => {
    const occ = computeOccupiedBounds(cap.grid);
    const vs = cap.grid.voxelSizeMeters;
    return {
      idx,
      partName: cap.partName,
      grid: cap.grid,
      occ,
      solidCount: occ.solidCount,
      sizeM: [
        (occ.maxX - occ.minX + 1) * vs,
        (occ.maxY - occ.minY + 1) * vs,
        (occ.maxZ - occ.minZ + 1) * vs,
      ],
    };
  });

  const templatePartByGridIdx = new Map();
  const resolvedParts = [];

  for (let pi = 0; pi < parts.length; pi += 1) {
    const p = parts[pi];
    const solid = p.stats?.solidVoxels;
    const b = p.bounds;
    if (!Number.isFinite(solid) || solid <= 0 || !b) return null;
    const sx = b.max.x - b.min.x;
    const sy = b.max.y - b.min.y;
    const sz = b.max.z - b.min.z;

    let matched = gridEntries.find(
      (ge) =>
        ge.partName === p.name &&
        ge.solidCount === solid &&
        Math.abs(ge.sizeM[0] - sx) <= ge.grid.voxelSizeMeters * 2.1 &&
        Math.abs(ge.sizeM[1] - sy) <= ge.grid.voxelSizeMeters * 2.1 &&
        Math.abs(ge.sizeM[2] - sz) <= ge.grid.voxelSizeMeters * 2.1
    );
    if (!matched) {
      matched = gridEntries.find(
        (ge) =>
          ge.solidCount === solid &&
          Math.abs(ge.sizeM[0] - sx) <= ge.grid.voxelSizeMeters * 2.1 &&
          Math.abs(ge.sizeM[1] - sy) <= ge.grid.voxelSizeMeters * 2.1 &&
          Math.abs(ge.sizeM[2] - sz) <= ge.grid.voxelSizeMeters * 2.1
      );
    }
    if (!matched) return null;

    const partBufs = getPartBuffersForGroup(handle, p, pi);
    if (partBufs.length === 0) return null;

    let transform = 'identity';
    if (!templatePartByGridIdx.has(matched.idx)) {
      templatePartByGridIdx.set(matched.idx, {
        gridEntry: matched,
        templatePart: p,
        templateBuffers: partBufs,
      });
    } else {
      const tpl = templatePartByGridIdx.get(matched.idx);
      const rel = detectBufferTransformRelation(tpl.templateBuffers, partBufs);
      if (!rel) return null;
      transform = rel;
    }

    const translation = normalizeVec3Array(p.localOffset) || [0, 0, 0];
    resolvedParts.push({
      name: p.name || `part_${pi}`,
      gridIdx: matched.idx,
      transform,
      translation,
      bounds: b,
    });
  }

  const uniqueTemplates = [...templatePartByGridIdx.values()];
  const lodEntries = [];

  for (let li = 0; li < lodSteps.length; li += 1) {
    const lodStep = lodSteps[li];
    const lodName = `LOD${li}`;
    const prefix = `lod${li}_atlas`;

    const partSpecs = [];
    const partGrids = [];
    for (const tpl of uniqueTemplates) {
      const ge = tpl.gridEntry;
      const dsGrid = lodStep > 1 ? downsampleVoxelGrid(ge.grid, lodStep) : ge.grid;
      const dsOcc = computeOccupiedBounds(dsGrid);
      const dsVs = dsGrid.voxelSizeMeters;
      const b = tpl.templatePart.bounds;
      const origin = [
        dsOcc.minX - b.min.x / dsVs,
        dsOcc.minY - b.min.y / dsVs,
        dsOcc.minZ - b.min.z / dsVs,
      ];
      const tplId = `tpl_${ge.idx}`;
      partSpecs.push({
        id: tplId,
        parent: null,
        origin,
        unitM: dsVs,
        collisionRole: 'solid',
      });
      partGrids.push({ partName: tplId, grid: dsGrid });
    }

    const lodPartGraph = captureParts({ parts: partSpecs }, partGrids);
    const batch = pageFaces(lodPartGraph, {
      gutterPx: 1,
      keyPrefix: prefix,
      semTable,
      bakePartTransform: false,
    });

    const buffersByTplId = new Map();
    for (const surf of batch.surfaces) {
      let list = buffersByTplId.get(surf.part);
      if (!list) {
        list = [];
        buffersByTplId.set(surf.part, list);
      }
      list.push({
        materialKey: surf.pageKey,
        bucket: surf.bucket,
        positions: surf.positions,
        normals: surf.normals,
        uvs: surf.uvs,
        indices: surf.indices,
      });
    }

    const mirroredCache = new Map();
    const glbNodes = [];
    for (const rp of resolvedParts) {
      const tplId = `tpl_${rp.gridIdx}`;
      const baseBufs = buffersByTplId.get(tplId) || [];
      let useBufs = baseBufs;
      if (rp.transform === 'mirrorX') {
        if (!mirroredCache.has(tplId)) {
          mirroredCache.set(tplId, mirrorAtlasBuffersX(baseBufs));
        }
        useBufs = mirroredCache.get(tplId);
      }
      glbNodes.push({
        name: rp.name,
        translation: rp.translation,
        meshKey: `${prefix}_${tplId}_${rp.transform}`,
        buffers: useBufs,
        children: [],
      });
    }

    lodEntries.push({
      lodIndex: li,
      name: lodName,
      lodStep,
      nodes: glbNodes,
      buffers: null,
      atlases: batch.pages,
      batch,
      partToBone: null,
      stats: {
        ...batch.stats,
        quadCompressionRatio:
          batch.stats.quadCount > 0
            ? +(batch.stats.rawExposedFaceCount / batch.stats.quadCount).toFixed(4)
            : 1,
      },
    });
  }

  return lodEntries;
}

/**
 * Builds deduplicated instanced glTF nodes directly from a multi-part `Group` handle's
 * `object3D.children` (and root `buffers` if any), sharing identical sub-meshes via `meshKey`.
 */
function buildInstancedGroupNodes(handle, keyPrefix = 'grp') {
  const nodes = [];
  const uniqueHashes = new Set();
  let totalVerts = 0;
  let totalTris = 0;
  let uniqueDrawCalls = 0;

  const rootBufs = Array.isArray(handle?.object3D?.buffers) ? handle.object3D.buffers : [];
  if (rootBufs.length > 0) {
    const h = hashMeshBuffers(rootBufs);
    const meshKey = `${keyPrefix}_${h}`;
    if (!uniqueHashes.has(meshKey)) {
      uniqueHashes.add(meshKey);
      uniqueDrawCalls += rootBufs.length;
    }
    for (const b of rootBufs) {
      totalVerts += b.positions ? b.positions.length / 3 : 0;
      totalTris += b.indices ? b.indices.length / 3 : 0;
    }
    nodes.push({
      name: handle.parts?.[0]?.name || 'root_body',
      translation: [0, 0, 0],
      meshKey,
      buffers: rootBufs,
      children: [],
    });
  }

  function convertChild(child, idx) {
    const bufs = Array.isArray(child?.buffers) ? child.buffers : [];
    const childNodes = Array.isArray(child?.children)
      ? child.children.map((gc, gi) => convertChild(gc, gi)).filter(Boolean)
      : [];
    if (bufs.length === 0 && childNodes.length === 0) return null;

    let meshKey;
    if (bufs.length > 0) {
      const h = hashMeshBuffers(bufs);
      meshKey = `${keyPrefix}_${h}`;
      if (!uniqueHashes.has(meshKey)) {
        uniqueHashes.add(meshKey);
        uniqueDrawCalls += bufs.length;
      }
      for (const b of bufs) {
        totalVerts += b.positions ? b.positions.length / 3 : 0;
        totalTris += b.indices ? b.indices.length / 3 : 0;
      }
    }

    return {
      name: String(child.name || `part_${idx}`),
      translation: normalizeVec3Array(child.position ?? child.translation) || [0, 0, 0],
      rotation: child.rotation ?? null,
      scale: child.scale ?? null,
      ...(meshKey ? { meshKey } : {}),
      buffers: bufs,
      children: childNodes,
    };
  }

  const kids = Array.isArray(handle?.object3D?.children) ? handle.object3D.children : [];
  for (let i = 0; i < kids.length; i += 1) {
    const node = convertChild(kids[i], i);
    if (node) nodes.push(node);
  }

  return {
    nodes,
    uniqueMeshCount: uniqueHashes.size,
    totalVerts,
    totalTris,
    drawCalls: uniqueDrawCalls,
  };
}

function computeBuffersLocalAabb(buffers) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let hasPos = false;
  for (const b of buffers || []) {
    const p = b?.positions;
    if (!p || p.length < 3) continue;
    hasPos = true;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i];
      const y = p[i + 1];
      const z = p[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  }
  if (!hasPos) return null;
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    size: [maxX - minX, maxY - minY, maxZ - minZ],
  };
}

/**
 * When a multi-part monumental Group falls back to LOD1/LOD2 to satisfy maxGlbBytes,
 * VoxelCraftGrid's 0.25m constructor voxel-size ceiling can shrink coarse sub-meshes
 * (e.g. factor=3 -> 0.667x, factor=4 -> 0.50x) while keeping LOD0 node translations intact,
 * tearing upper stories off lower stories. Remap shrunken LOD>0 sub-mesh AABBs back onto
 * their exact LOD0 physical meter bounds (deduplicated per meshKey).
 */
function preserveInstancedGroupLodScale(lod0Group, candidateGroup) {
  const rescaledByKey = new Map();
  function walk(nodes0, nodes1) {
    if (!Array.isArray(nodes0) || !Array.isArray(nodes1)) return;
    const byName0 = new Map();
    for (const n0 of nodes0) {
      if (n0?.name && !byName0.has(n0.name)) byName0.set(n0.name, n0);
    }
    for (let i = 0; i < nodes1.length; i += 1) {
      const n1 = nodes1[i];
      const n0 = (n1?.name && byName0.get(n1.name)) || nodes0[i];
      if (!n0 || !n1) continue;
      if (Array.isArray(n0.buffers) && n0.buffers.length > 0 && Array.isArray(n1.buffers) && n1.buffers.length > 0) {
        const cacheKey = n1.meshKey || `${n1.name}_${i}`;
        if (rescaledByKey.has(cacheKey)) {
          n1.buffers = rescaledByKey.get(cacheKey);
        } else {
          const b0 = computeBuffersLocalAabb(n0.buffers);
          const b1 = computeBuffersLocalAabb(n1.buffers);
          if (b0 && b1) {
            const sx = b0.size[0] > 0.2 && b1.size[0] > 0.05 ? b0.size[0] / b1.size[0] : 1;
            const sy = b0.size[1] > 0.2 && b1.size[1] > 0.05 ? b0.size[1] / b1.size[1] : 1;
            const sz = b0.size[2] > 0.2 && b1.size[2] > 0.05 ? b0.size[2] / b1.size[2] : 1;
            if (Math.max(sx, sy, sz) > 1.05) {
              const cloned = n1.buffers.map((buf) => {
                if (!buf?.positions) return buf;
                const src = buf.positions;
                const dst = new Float32Array(src.length);
                for (let k = 0; k < src.length; k += 3) {
                  dst[k] = b0.min[0] + (src[k] - b1.min[0]) * sx;
                  dst[k + 1] = b0.min[1] + (src[k + 1] - b1.min[1]) * sy;
                  dst[k + 2] = b0.min[2] + (src[k + 2] - b1.min[2]) * sz;
                }
                return { ...buf, positions: dst };
              });
              rescaledByKey.set(cacheKey, cloned);
              n1.buffers = cloned;
            }
          }
        }
      }
      if (n0.children?.length && n1.children?.length) {
        walk(n0.children, n1.children);
      }
    }
  }
  walk(lod0Group?.nodes, candidateGroup?.nodes);
}

/**
 * Resolves a pack/entry to a build function and metadata record.
 * Supports `--variant v1|v2` (default `'v1'`) for dual-variant entries.
 */
async function resolveAssetTarget({ entryId, packId, modulePath, nameZh, category, variant = 'v1' }) {
  if (modulePath) {
    const absPath = path.resolve(REPO_ROOT, modulePath);
    const mod = await import(pathToFileURL(absPath).href);
    const rawEntry = mod.ASSET_ENTRY || mod.default || mod;
    const { activeEntry, styleVariant } = resolveStyleVariantEntry(rawEntry, variant);

    let buildFn;
    if (typeof mod.buildTimberlandGreyWolfVisual === 'function') {
      buildFn = (ctx) => mod.buildTimberlandGreyWolfVisual(ctx);
    } else if (typeof mod.build === 'function') {
      const isTwoArg = mod.build.length >= 2 || entryId === 'c9_blp_fountain_atrium_courtyard';
      buildFn = isTwoArg ? (ctx) => mod.build(entryId, ctx) : (ctx) => mod.build(ctx);
    } else if (typeof activeEntry?.buildVisual === 'function') {
      buildFn = (ctx) => activeEntry.buildVisual(ctx);
    } else {
      throw new Error(`Module ${modulePath} does not export a recognized build function`);
    }

    return {
      entryId,
      packId: packId || 'direct_module',
      absPath,
      mod,
      entry: activeEntry,
      rawEntry,
      styleVariant,
      nameZh: nameZh || mod.spec?.nameZh || activeEntry?.name || rawEntry?.name || entryId,
      category: category || mod.spec?.category || activeEntry?.category || rawEntry?.category || 'unknown',
      sockets:
        activeEntry?.creatureMeta?.sockets ||
        rawEntry?.creatureMeta?.sockets ||
        activeEntry?.sockets ||
        rawEntry?.sockets ||
        mod.spec?.sockets ||
        [],
      atomicSpec: activeEntry?.atomicSpec || rawEntry?.atomicSpec || mod.spec?.atomicSpec || null,
      buildFn,
    };
  }

  const manifest = loadManifestCached();

  let packRecord = packId ? manifest.packs.find((p) => p.packId === packId) : null;
  if (packId && !packRecord) {
    throw new Error(`Pack "${packId}" not found in src/content/packs/manifest.json`);
  }

  if (packRecord) {
    const loaded = await loadPackRecordCached(packRecord);
    const rawEntry = loaded.entryById.get(entryId);
    if (!rawEntry) {
      throw new Error(`Entry "${entryId}" not found in pack "${packId}"`);
    }
    const { activeEntry, styleVariant } = resolveStyleVariantEntry(rawEntry, variant);
    if (typeof activeEntry?.buildVisual !== 'function') {
      throw new Error(`Entry "${entryId}" in pack "${packId}" does not expose buildVisual(ctx)`);
    }
    return {
      entryId,
      packId: loaded.packId,
      absPath: loaded.absPath,
      mod: loaded.packMod,
      entry: activeEntry,
      rawEntry,
      styleVariant,
      nameZh: activeEntry.name || rawEntry.name || entryId,
      category: activeEntry.category || rawEntry.category || loaded.domain || 'unknown',
      sockets:
        activeEntry.creatureMeta?.sockets ||
        rawEntry.creatureMeta?.sockets ||
        activeEntry.sockets ||
        rawEntry.sockets ||
        [],
      atomicSpec: activeEntry.atomicSpec || rawEntry.atomicSpec || null,
      buildFn: (ctx) =>
        activeEntry.buildVisual(
          styleVariant === 'single' ? ctx : { ...ctx, styleVariant, variant: styleVariant }
        ),
    };
  }

  // Fallback search across all manifest packs by entryId
  for (const p of manifest.packs) {
    if (p.enabled === false) continue;
    const loaded = await loadPackRecordCached(p);
    const rawEntry = loaded.entryById.get(entryId);
    if (rawEntry) {
      const { activeEntry, styleVariant } = resolveStyleVariantEntry(rawEntry, variant);
      if (typeof activeEntry?.buildVisual === 'function') {
        return {
          entryId,
          packId: loaded.packId,
          absPath: loaded.absPath,
          mod: loaded.packMod,
          entry: activeEntry,
          rawEntry,
          styleVariant,
          nameZh: activeEntry.name || rawEntry.name || entryId,
          category: activeEntry.category || rawEntry.category || loaded.domain || 'unknown',
          sockets:
            activeEntry.creatureMeta?.sockets ||
            rawEntry.creatureMeta?.sockets ||
            activeEntry.sockets ||
            rawEntry.sockets ||
            [],
          atomicSpec: activeEntry.atomicSpec || rawEntry.atomicSpec || null,
          buildFn: (ctx) =>
            activeEntry.buildVisual(
              styleVariant === 'single' ? ctx : { ...ctx, styleVariant, variant: styleVariant }
            ),
        };
      }
    }
  }

  throw new Error(`Entry "${entryId}" not found in any pack in src/content/packs/manifest.json`);
}

/**
 * Discovers target asset specs from `src/content/packs/manifest.json` for `--batch`.
 */
export async function discoverBatchTargets({ ids = null, packId = null, category = null, limit = null, strictMaterials = false } = {}) {
  registerThreeShim();
  const manifest = loadManifestCached();

  const idList = Array.isArray(ids) && ids.length > 0 ? ids : null;
  const remainingIds = idList ? new Set(idList) : null;
  const foundById = new Map();
  const discovered = [];

  // Check SPIKE_ASSETS first for fast resolution of known direct modules when packId not forced
  if (remainingIds && !packId && !strictMaterials) {
    for (const sp of SPIKE_ASSETS) {
      if (remainingIds.has(sp.entryId)) {
        foundById.set(sp.entryId, sp);
        remainingIds.delete(sp.entryId);
      }
    }
  }

  if (!remainingIds || remainingIds.size > 0) {
    for (const p of manifest.packs) {
      if (p.enabled === false) continue;
      if (packId && p.packId !== packId) continue;
      if (category && !idList) {
        const dom = String(p.domain || '').toLowerCase();
        const catLow = String(category).toLowerCase();
        if (dom && !dom.includes(catLow) && !['cultures', 'settlement_layouts', 'furnishings', 'fauna', 'weapons_tools'].includes(dom)) {
          continue;
        }
      }

      const loaded = await loadPackRecordCached(p);

      for (const e of loaded.entries) {
        if (!e || typeof e.buildVisual !== 'function') continue;

        if (remainingIds) {
          if (remainingIds.has(e.id)) {
            foundById.set(e.id, {
              entryId: e.id,
              packId: p.packId,
              nameZh: e.name || e.id,
              category: e.category || p.domain || 'unknown',
            });
            remainingIds.delete(e.id);
          }
          continue;
        }

        if (category) {
          const catLow = String(category).toLowerCase();
          const eCat = String(e.category || '').toLowerCase();
          const pDom = String(p.domain || '').toLowerCase();
          if (eCat !== catLow && pDom !== catLow && !eCat.includes(catLow) && !pDom.includes(catLow)) {
            continue;
          }
        }

        discovered.push({
          entryId: e.id,
          packId: p.packId,
          nameZh: e.name || e.id,
          category: e.category || p.domain || 'unknown',
        });

        if (limit && discovered.length >= limit) {
          return discovered;
        }
      }

      if (remainingIds && remainingIds.size === 0) break;
    }
  }

  if (idList) {
    if (remainingIds.size > 0) {
      throw new Error(`Batch --ids not found in catalog: ${[...remainingIds].join(', ')}`);
    }
    const ordered = idList.map((id) => foundById.get(id));
    return limit ? ordered.slice(0, limit) : ordered;
  }

  return limit ? discovered.slice(0, limit) : discovered;
}

/**
 * Exports a single asset into `<outDir>/<entryId>.{cvox,glb,meta.json}`.
 */
export async function exportSingleAsset(targetSpec, options = {}) {
  registerThreeShim();
  const semTable = loadSemanticMaterialTable();
  const stripStaticWater = options.stripStaticWater !== false;
  const stripOrganicApron = options.stripOrganicApron === true;
  const maxGlbBytes = options.maxGlbBytes ?? DEFAULT_MAX_GLB_BYTES;
  const meshMode = options.meshMode === 'vertex' ? 'vertex' : 'atlas';
  const requestedVariant = options.variant || targetSpec?.variant || 'v1';
  const separateLods = Boolean(options.separateLods);
  const skipCvox = Boolean(options.skipCvox);
  const maxCvoxBytes = options.maxCvoxBytes ?? Infinity;
  const strictMaterials = options.strictMaterials === true;
  // A legacy sidecar or an unchanged pack entrypoint cannot prove coverage of current parts.
  const resume = Boolean(options.resume) && !strictMaterials;
  const outDir = path.resolve(options.outDir || path.join(REPO_ROOT, 'godot/assets/spike'));
  fs.mkdirSync(outDir, { recursive: true });

  const resolved = await resolveAssetTarget({ ...targetSpec, variant: requestedVariant });
  const sourceDigest = sha256File(resolved.absPath);

  const cvoxPath = path.join(outDir, `${resolved.entryId}.cvox`);
  const glbPath = path.join(outDir, `${resolved.entryId}.glb`);
  const metaPath = path.join(outDir, `${resolved.entryId}.meta.json`);

  // Incremental resume check based on sourceDigest + meshMode + styleVariant + sidecarRevision
  if (resume && fs.existsSync(metaPath) && fs.existsSync(glbPath)) {
    try {
      const existingMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      if (
        existingMeta.sourceDigest === sourceDigest &&
        (existingMeta.meshMode || 'vertex') === meshMode &&
        (existingMeta.styleVariant || 'single') === resolved.styleVariant &&
        existingMeta.sidecarRevision === EXPORT_SIDECAR_REVISION &&
        Boolean(existingMeta.stripOrganicApron) === stripOrganicApron
      ) {
        return {
          entryId: resolved.entryId,
          cvoxPath: fs.existsSync(cvoxPath) ? cvoxPath : null,
          glbPath,
          metaPath,
          meta: existingMeta,
          skipped: true,
        };
      }
    } catch {
      // Fall through to full export if existing meta is corrupted
    }
  }

  function requireCoverage(input, label) {
    const report = auditSemanticCoverage(input, { entryId: `${resolved.entryId} ${label}` });
    if (!report.ok) throw new Error(report.errors.join('\n'));
    return report;
  }

  function buildAtLod(lodLevel) {
    const capturedGrids = [];
    const seenRawGrids = new Map();
    let strippedStaticWaterVoxels = 0;
    const ctx = {
      lodLevel,
      inspectGrid(g, partName = 'root', offset = [0, 0, 0]) {
        const normOffset = Array.isArray(offset) ? [offset[0] ?? 0, offset[1] ?? 0, offset[2] ?? 0] : [0, 0, 0];
        const dupKey = `${partName}|${normOffset[0]},${normOffset[1]},${normOffset[2]}`;
        if (g && seenRawGrids.get(g)?.has(dupKey)) {
          return;
        }
        if (g) {
          if (!seenRawGrids.has(g)) seenRawGrids.set(g, new Set());
          seenRawGrids.get(g).add(dupKey);
        }
        // Strict intake audits original occupied cells, including parts that overlap
        // during merging and fluid placeholders the legacy path would erase.
        if (stripStaticWater && !strictMaterials) {
          strippedStaticWaterVoxels += stripFluidPlaceholdersFromGrid(g, semTable);
        }
        // Check plain arrays before conversion can truncate an invalid packed value.
        if (strictMaterials && (!(g?.cells instanceof Uint32Array) || !Array.isArray(g.materialKeys))) {
          requireCoverage([{ grid: g, partName }], `LOD${lodLevel}`);
        }
        capturedGrids.push({
          partName,
          offset: normOffset,
          grid: {
            dimX: g.dimX,
            dimY: g.dimY,
            dimZ: g.dimZ,
            voxelSizeMeters: g.voxelSizeMeters,
            materialKeys: Array.isArray(g.materialKeys) ? [...g.materialKeys] : null,
            ...(Array.isArray(g.palette) ? { palette: g.palette.map((e) => ({ ...e })) } : {}),
            ...(Array.isArray(g.materialSemanticIds) ? { materialSemanticIds: [...g.materialSemanticIds] } : {}),
            cells: new Uint32Array(g.cells),
          },
        });
      },
    };
    const handle = inspectBuiltGrid(
      () => inspectCraftBuild(resolved.entryId, ctx, resolved.buildFn),
      grid => { if (capturedGrids.length === 0) ctx.inspectGrid(grid); }
    );
    if (strictMaterials) requireCoverage(capturedGrids, `LOD${lodLevel}`);
    return { handle, capturedGrids, strippedStaticWaterVoxels };
  }

  const requestedLodSteps = options.lodSteps ?? (meshMode === 'atlas' ? DEFAULT_LOD_STEPS : [1]);
  assertLodStepsIncludeLod0(requestedLodSteps);

  const lod0 = buildAtLod(0);
  if (!lod0.capturedGrids || lod0.capturedGrids.length === 0) {
    throw new Error(`Missing required LOD0: no VoxelCraftGrid captured for "${resolved.entryId}"`);
  }
  const fixtures = extractFixtureSidecars(lod0.handle, resolved.entry, resolved.rawEntry, resolved.mod);
  const normalizedBounds = normalizeBoundsRecord(
    lod0.handle.bounds || resolved.entry?.bounds || resolved.rawEntry?.bounds || null
  );
  const multiPartGroup = isMultiPartGroupHandle(lod0.handle);
  let baseApronMeta = null;
  if (isBaseApronCategory(resolved.category)) {
    if (stripOrganicApron && !multiPartGroup && lod0.capturedGrids.length === 1) {
      const stripRes = stripOrganicApronFromGrid(lod0.capturedGrids[0].grid, semTable, {
        bounds: normalizedBounds,
      });
      baseApronMeta = stripRes.postStripMeta;
    }
  }
  const partGraph = captureParts(lod0.handle, lod0.capturedGrids);
  const mergedGrid = mergeCapturedGrids(lod0.capturedGrids);
  if (isBaseApronCategory(resolved.category) && !baseApronMeta) {
    if (stripOrganicApron) {
      const stripRes = stripOrganicApronFromGrid(mergedGrid, semTable, {
        bounds: normalizedBounds,
      });
      baseApronMeta = stripRes.postStripMeta;
    } else {
      baseApronMeta = classifyBaseApron(mergedGrid, semTable, {
        bounds: normalizedBounds,
      });
    }
  }
  const semanticCoverage = strictMaterials ? requireCoverage(mergedGrid, 'CVOX') : null;
  const semanticMaterials = semanticCoverage?.materials ?? summarizeSemanticMaterials(mergedGrid, semTable);

  // Encode .cvox v1 from LOD0 merged voxel field
  const cvoxBytes = encodeCvox({
    dimX: mergedGrid.dimX,
    dimY: mergedGrid.dimY,
    dimZ: mergedGrid.dimZ,
    voxelSizeMeters: mergedGrid.voxelSizeMeters,
    packedCells: mergedGrid.packedCells,
    materialKeys: mergedGrid.materialKeys,
    resolveSemantic(matKey, rgb) {
      const sem = resolveSemanticMaterial(matKey, rgb, semTable);
      let flags = 0;
      if (sem.key === 'emissive_rune' || sem.key === 'eye_luminous') flags |= 1;
      if (sem.key === 'glass' || sem.key === 'ice') flags |= 2;
      return { id: sem.id, flags };
    },
  });

  const { skeleton: skel0, glbNodes: glbNodes0 } = extractSkeletonFromHandle(lod0.handle);
  const sockets = Array.isArray(resolved.sockets)
    ? resolved.sockets.map((s) => ({
        socketId: s.socketId || s.name,
        parentBoneId: s.parentBoneId ?? null,
        position: s.position ? [s.position.x ?? 0, s.position.y ?? 0, s.position.z ?? 0] : [0, 0, 0],
        rotation: s.rotation
          ? [s.rotation.x ?? 0, s.rotation.y ?? 0, s.rotation.z ?? 0, s.rotation.w ?? 1]
          : [0, 0, 0, 1],
        scale: s.scale ? [s.scale.x ?? 1, s.scale.y ?? 1, s.scale.z ?? 1] : [1, 1, 1],
      }))
    : [];

  let multiPartAtlasLods = null;
  let usedInstancedGroupFallback = false;

  if (multiPartGroup && meshMode === 'atlas') {
    multiPartAtlasLods = tryBuildMultiPartAtlasLods(
      lod0.handle,
      lod0.capturedGrids,
      semTable,
      requestedLodSteps
    );
    if (!multiPartAtlasLods) {
      usedInstancedGroupFallback = true;
    }
  } else if (multiPartGroup) {
    usedInstancedGroupFallback = true;
  }

  // Always compute atlas LODs so vertex vs atlas comparison stats are exact in both modes
  const atlasLods = multiPartAtlasLods
    ? multiPartAtlasLods
    : buildAtlasLods(
        lod0.handle,
        lod0.capturedGrids,
        mergedGrid,
        semTable,
        usedInstancedGroupFallback ? [1] : requestedLodSteps
      );
  const atlasLod0 = atlasLods[0];
  const atlasStats = summarizeAtlasStats(atlasLod0);

  const vertexCountVertexMode = lod0.handle.stats?.vertexCount ?? 0;
  const vertexCountAtlasMode = atlasLod0.stats.vertexCount;
  const vertexReductionRatio =
    vertexCountVertexMode > 0
      ? +((vertexCountVertexMode - vertexCountAtlasMode) / vertexCountVertexMode).toFixed(4)
      : 0;

  // Optionally save LOD0 primary albedo_ao.png preview if requested
  if (options.saveAtlasPreviewPath && atlasLod0.atlases.length > 0) {
    fs.mkdirSync(path.dirname(options.saveAtlasPreviewPath), { recursive: true });
    fs.writeFileSync(options.saveAtlasPreviewPath, atlasLod0.atlases[0].albedoAoPng);
  }

  let glbBytes;
  let lod0GlbBytes = 0;
  let exportedLod = 0;
  let lodDowngradeReason = null;
  let exportedVertexCount = vertexCountAtlasMode;
  let exportedTriangleCount = atlasLod0.stats.triangleCount;
  let exportedDrawCalls = atlasLod0.atlases.length;
  let exportStrategy = skel0 ? 'rigged_atlas' : 'single_atlas';
  const separateLodPaths = [];

  const isV7MultiPitch = lod0.handle?.styleId === 'teardown_v7_option3';
  const linearizeVertexColorBuffers = (bufs) => (Array.isArray(bufs) ? bufs.map((b) => {
    if (!b?.colors) return b;
    const src = b.colors;
    const lin = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 1) {
      const c = Math.max(0, Math.min(1, src[i]));
      lin[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }
    return { ...b, colors: lin };
  }) : []);
  const linearizeGlbNodes = (nodeList) => (Array.isArray(nodeList) ? nodeList.map((n) => ({
    ...n,
    buffers: linearizeVertexColorBuffers(n.buffers),
    children: linearizeGlbNodes(n.children),
  })) : undefined);

  if (isV7MultiPitch) {
    // Lossless multi-pitch Teardown v7 (3.125cm body + 1.5625cm hands/neck + 1.25cm Option-3 head)
    exportStrategy = glbNodes0 ? 'v7_multipitch_rigged' : 'v7_multipitch_vertex';
    const linBuffers = glbNodes0 ? undefined : linearizeVertexColorBuffers(lod0.handle.object3D?.buffers || []);
    const linNodes = glbNodes0 ? linearizeGlbNodes(glbNodes0) : undefined;
    glbBytes = writeGlb({
      name: resolved.entryId,
      buffers: linBuffers,
      nodes: linNodes,
      sockets,
    });
    lod0GlbBytes = glbBytes.byteLength;
    exportedVertexCount = lod0.handle.stats?.vertexCount ?? vertexCountVertexMode;
    exportedTriangleCount = lod0.handle.stats?.triangleCount ?? 0;
    exportedDrawCalls = lod0.handle.stats?.drawCalls ?? (linBuffers?.length || 1);
  } else if (usedInstancedGroupFallback) {
    // True-scale multi-part Group assembly with glTF meshKey instancing and LOD0 -> LOD1 -> LOD2 budget fitting
    exportStrategy = 'multipart_vertex_instanced';
    let activeHandle = lod0.handle;
    let builtGroup = buildInstancedGroupNodes(activeHandle, 'lod0');
    glbBytes = writeGlb({
      name: resolved.entryId,
      nodes: builtGroup.nodes,
      sockets,
    });
    lod0GlbBytes = glbBytes.byteLength;

    if (glbBytes.byteLength > maxGlbBytes) {
      const lod0GroupRef = builtGroup;
      for (const fallbackLod of [1, 2]) {
        const lodCandidate = buildAtLod(fallbackLod);
        const candidateGroup = buildInstancedGroupNodes(lodCandidate.handle, `lod${fallbackLod}`);
        preserveInstancedGroupLodScale(lod0GroupRef, candidateGroup);
        const candidateGlb = writeGlb({
          name: resolved.entryId,
          nodes: candidateGroup.nodes,
          sockets,
        });
        lodDowngradeReason = `LOD0 instanced Group GLB (${lod0GlbBytes} bytes) exceeded ${maxGlbBytes} bytes; exported LOD${fallbackLod} instanced Group GLB (${candidateGlb.byteLength} bytes, ${candidateGroup.uniqueMeshCount} unique meshes across ${candidateGroup.nodes.length} parts)`;
        glbBytes = candidateGlb;
        activeHandle = lodCandidate.handle;
        builtGroup = candidateGroup;
        exportedLod = fallbackLod;
        if (glbBytes.byteLength <= maxGlbBytes) break;
      }
      if (!options.quiet) {
        console.error(`[export-assets] ${resolved.entryId}: ${lodDowngradeReason}`);
      }
    }

    exportedVertexCount = builtGroup.totalVerts || (activeHandle.stats?.vertexCount ?? 0);
    exportedTriangleCount = builtGroup.totalTris || (activeHandle.stats?.triangleCount ?? 0);
    exportedDrawCalls = builtGroup.drawCalls || (activeHandle.stats?.drawCalls ?? 0);
  } else if (meshMode === 'atlas') {
    if (multiPartAtlasLods) exportStrategy = 'multipart_atlas_instanced';
    const allAtlases = [];
    for (const lod of atlasLods) {
      for (const a of lod.atlases) allAtlases.push(a);
    }

    const rigidPartToBone = atlasLod0.partToBone || undefined;
    glbBytes = writeGlb({
      name: resolved.entryId,
      atlases: allAtlases,
      lods: atlasLods.map((lod, idx) => ({
        lodIndex: idx,
        name: lod.name,
        layerTag: lod.name,
        nodes: lod.nodes || undefined,
        buffers: lod.buffers || undefined,
      })),
      partToBone: rigidPartToBone,
      sockets,
    });
    lod0GlbBytes = glbBytes.byteLength;

    if (glbBytes.byteLength > maxGlbBytes) {
      // Fallback 1: LOD0 only
      const lod0OnlyGlb = writeGlb({
        name: resolved.entryId,
        atlases: atlasLod0.atlases,
        nodes: atlasLod0.nodes || undefined,
        buffers: atlasLod0.buffers || undefined,
        partToBone: rigidPartToBone,
        sockets,
      });
      if (lod0OnlyGlb.byteLength <= maxGlbBytes) {
        lodDowngradeReason = `Combined 3-LOD atlas GLB (${lod0GlbBytes} bytes) exceeded ${maxGlbBytes} bytes; exported LOD0-only atlas GLB (${lod0OnlyGlb.byteLength} bytes)`;
        glbBytes = lod0OnlyGlb;
      } else {
        // Fallback 2: LOD1 only
        const atlasLod1 = atlasLods[1] || atlasLod0;
        const lod1OnlyGlb = writeGlb({
          name: resolved.entryId,
          atlases: atlasLod1.atlases,
          nodes: atlasLod1.nodes || undefined,
          buffers: atlasLod1.buffers || undefined,
          sockets,
        });
        if (lod1OnlyGlb.byteLength <= maxGlbBytes || !atlasLods[2]) {
          lodDowngradeReason = `LOD0 atlas GLB (${lod0OnlyGlb.byteLength} bytes) exceeded ${maxGlbBytes} bytes; exported LOD1 atlas GLB (${lod1OnlyGlb.byteLength} bytes)`;
          glbBytes = lod1OnlyGlb;
          exportedLod = 1;
          exportedVertexCount = atlasLod1.stats.vertexCount;
          exportedTriangleCount = atlasLod1.stats.triangleCount;
          exportedDrawCalls = atlasLod1.atlases.length;
        } else {
          // Fallback 3: LOD2 only
          const atlasLod2 = atlasLods[2];
          const lod2OnlyGlb = writeGlb({
            name: resolved.entryId,
            atlases: atlasLod2.atlases,
            nodes: atlasLod2.nodes || undefined,
            buffers: atlasLod2.buffers || undefined,
            sockets,
          });
          lodDowngradeReason = `LOD1 atlas GLB (${lod1OnlyGlb.byteLength} bytes) exceeded ${maxGlbBytes} bytes; exported LOD2 atlas GLB (${lod2OnlyGlb.byteLength} bytes)`;
          glbBytes = lod2OnlyGlb;
          exportedLod = 2;
          exportedVertexCount = atlasLod2.stats.vertexCount;
          exportedTriangleCount = atlasLod2.stats.triangleCount;
          exportedDrawCalls = atlasLod2.atlases.length;
        }
      }
      if (!options.quiet) {
        console.error(`[export-assets] ${resolved.entryId}: ${lodDowngradeReason}`);
      }
    }

    if (separateLods) {
      for (let li = 0; li < atlasLods.length; li += 1) {
        const lod = atlasLods[li];
        const lodGlb = writeGlb({
          name: `${resolved.entryId}_lod${li}`,
          atlases: lod.atlases,
          nodes: lod.nodes || undefined,
          buffers: lod.buffers || undefined,
          sockets: li === 0 ? sockets : [],
        });
        const check = validateGlbHeader(lodGlb);
        if (!check.valid) {
          throw new Error(`Separate LOD${li} GLB invalid for ${resolved.entryId}: ${check.errors.join('; ')}`);
        }
        const p = path.join(outDir, `${resolved.entryId}_lod${li}.glb`);
        fs.writeFileSync(p, lodGlb);
        separateLodPaths.push(p);
      }
    }
  } else {
    // Legacy vertex-color mode (backward compatible)
    exportStrategy = 'vertex';
    let activeHandle = lod0.handle;
    glbBytes = writeGlb({
      name: resolved.entryId,
      buffers: glbNodes0 ? undefined : lod0.handle.object3D?.buffers || [],
      nodes: glbNodes0 || undefined,
      sockets,
    });
    lod0GlbBytes = glbBytes.byteLength;

    if (glbBytes.byteLength > maxGlbBytes) {
      const lod1 = buildAtLod(1);
      const { glbNodes: glbNodes1 } = extractSkeletonFromHandle(lod1.handle);
      const glb1 = writeGlb({
        name: resolved.entryId,
        buffers: glbNodes1 ? undefined : lod1.handle.object3D?.buffers || [],
        nodes: glbNodes1 || undefined,
        sockets,
      });
      lodDowngradeReason = `LOD0 GLB (${lod0GlbBytes} bytes) exceeded ${maxGlbBytes} bytes; exported LOD1 (${glb1.byteLength} bytes)`;
      glbBytes = glb1;
      activeHandle = lod1.handle;
      exportedLod = 1;
      if (!options.quiet) {
        console.error(`[export-assets] ${resolved.entryId}: ${lodDowngradeReason}`);
      }
    }

    exportedVertexCount = activeHandle.stats?.vertexCount ?? 0;
    exportedTriangleCount = activeHandle.stats?.triangleCount ?? 0;
    exportedDrawCalls = activeHandle.stats?.drawCalls ?? 0;
  }

  const glbValidation = inspectGlb(glbBytes);
  if (!glbValidation.valid) {
    throw new Error(`Generated GLB failed validation for ${resolved.entryId}: ${glbValidation.errors.join('; ')}`);
  }

  // Build and validate Blueprint 3.1 / 3.3 BundleIndex via asset-manifest.mjs
  const bundleLodDescriptors = atlasLods.map((lod, idx) => ({
    lod: idx,
    name: lod.name,
    lodMode: separateLods ? 'separate_file' : 'layer_tag',
    file: separateLods ? `${resolved.entryId}_lod${idx}.glb` : `${resolved.entryId}.glb`,
    layerTag: separateLods ? null : lod.name,
    pages: lod.atlases,
    surfaces: lod.batch?.surfaces || [],
    bounds: lod.batch?.bounds || null,
    stats: lod.stats,
    glbBytes: !separateLods && idx === 0 ? glbBytes : null,
    partToBone: lod.partToBone || null,
  }));

  const bundleIndex = writeBundle(partGraph, bundleLodDescriptors, {
    pack: resolved.packId,
    entry: resolved.entryId,
    variant: resolved.styleVariant === 'single' ? 'default' : resolved.styleVariant,
    sourceSha: sourceDigest,
    meshMode,
    gutterPx: 1,
    dependencies: [
      { kind: 'semantic_material_table', ref: 'docs/architecture_research/semantic_material_table.json', version: semTable.schemaVersion },
    ],
  });
  validateBundleIndex(bundleIndex, { throwOnError: true });

  // Extract fluid containers/sources/rotors and run 3D BFS watertightness audit on LOD0 grid
  const { fluidContainers, fluidSources, hydroRotors } = extractFluidDescriptors(
    lod0.handle,
    resolved.mod,
    resolved.entry,
    resolved.rawEntry
  );
  for (const container of fluidContainers) {
    const audit = auditContainerWatertightness(mergedGrid, container, lod0.handle.bounds);
    container.watertight = audit.watertight;
    container.firstLeakVoxel = audit.firstLeakVoxel;
    container.watertightAudit = {
      seedVoxel: audit.seedVoxel,
      cavityEmptyVoxels: audit.cavityEmptyVoxels,
      maxCheckY: audit.maxCheckY,
      ...(audit.note ? { note: audit.note } : {}),
    };
  }

  // Extract Wave-4/5 pure-data sidecars
  const { eyeSockets, eyeProfile } = extractEyeSidecars(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const roomKit = extractRoomKitSidecar(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const { motionProfile, motionFit } = extractMotionSidecars(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const interactionSockets = extractInteractionSockets(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const kineticParts = extractKineticParts(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const rawClothParts = extractSurfaceChannelList(
    'clothParts',
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const rawGlassPanes = extractSurfaceChannelList(
    'glassPanes',
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const clothParts =
    rawClothParts.length > 0 && isArchitecturalCategory(resolved.category)
      ? sanitizeBuildingClothParts(rawClothParts, lod0.handle, {
          category: resolved.category,
          glassPanes: rawGlassPanes,
          buildingMeta: resolved.entry?.buildingMeta ?? lod0.handle?.buildingMeta,
          interactionSockets,
          furnishingMeta: resolved.entry?.furnishingMeta ?? lod0.handle?.furnishingMeta,
        })
      : rawClothParts;
  const atomicSpec = extractAtomicSpec(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const colliders = extractColliders(
    lod0.handle,
    resolved.entry,
    resolved.rawEntry,
    resolved.mod
  );
  const rig = buildRigSummary(skel0, lod0.handle);
  const megacityMeta = lod0.handle.megacity || resolved.entry?.megacity || resolved.rawEntry?.megacity || null;

  const occ = computeOccupiedBounds({
    dimX: mergedGrid.dimX,
    dimY: mergedGrid.dimY,
    dimZ: mergedGrid.dimZ,
    cells: mergedGrid.packedCells,
  });
  const totalSolidVoxels =
    multiPartGroup && Number.isFinite(lod0.handle.stats?.solidVoxels) && lod0.handle.stats.solidVoxels > occ.solidCount
      ? lod0.handle.stats.solidVoxels
      : occ.solidCount;

  const writeCvoxFile = !skipCvox && cvoxBytes.byteLength <= maxCvoxBytes;
  const cvoxOmittedReason = skipCvox
    ? 'omitted_by_flag'
    : cvoxBytes.byteLength > maxCvoxBytes
      ? `cvox_bytes_${cvoxBytes.byteLength}_exceeded_limit_${maxCvoxBytes}`
      : null;

  const receipt = {};
  if (strictMaterials) {
    receipt.semanticCoverage = semanticCoverage;
    receipt.glbSha256 = crypto.createHash('sha256').update(glbBytes).digest('hex');
    receipt.cvoxSha256 = writeCvoxFile ? crypto.createHash('sha256').update(cvoxBytes).digest('hex') : null;
    if (!targetSpec.modulePath) {
      const record = loadManifestCached().packs.find(p => p.packId === resolved.packId);
      receipt.packSourceDigest = computeDropInPackSource(REPO_ROOT, record).digest;
    }
  }

  const meta = {
    schemaVersion: EXPORT_META_SCHEMA_VERSION,
    sidecarRevision: EXPORT_SIDECAR_REVISION,
    entryId: resolved.entryId,
    packId: resolved.packId,
    nameZh: resolved.nameZh,
    category: resolved.category,
    styleVariant: resolved.styleVariant,
    meshMode,
    exportStrategy,
    voxelSizeMeters: mergedGrid.voxelSizeMeters,
    exportedLod,
    ...(lodDowngradeReason ? { lod0GlbBytes, lodDowngradeReason } : {}),
    vertexCountVertexMode,
    vertexCountAtlasMode,
    vertexReductionRatio,
    atlasStats,
    lods: atlasLods.map((lod) => ({
      name: lod.name,
      lodStep: lod.lodStep,
      vertexCount: lod.stats.vertexCount,
      triangleCount: lod.stats.triangleCount,
      quadCount: lod.stats.quadCount,
      atlasPageCount: lod.atlases.length,
    })),
    bounds: normalizedBounds,
    colliders,
    gridDimensions: [mergedGrid.dimX, mergedGrid.dimY, mergedGrid.dimZ],
    stats: {
      solidVoxels: totalSolidVoxels,
      vertices: exportedVertexCount,
      triangles: exportedTriangleCount,
      lod0VertexCount: meshMode === 'atlas' && !usedInstancedGroupFallback ? vertexCountAtlasMode : vertexCountVertexMode,
      lod0TriangleCount:
        meshMode === 'atlas' && !usedInstancedGroupFallback
          ? atlasLod0.stats.triangleCount
          : (lod0.handle.stats?.triangleCount ?? 0),
      exportedVertexCount,
      exportedTriangleCount,
      drawCalls: exportedDrawCalls,
      voxelSizeMeters: mergedGrid.voxelSizeMeters,
      cvoxBytes: cvoxBytes.byteLength,
      cvoxWritten: writeCvoxFile,
      ...(cvoxOmittedReason ? { cvoxOmittedReason } : {}),
      glbBytes: glbBytes.byteLength,
    },
    semanticMaterials,
    ...receipt,
    ...fixtures,
    sockets,
    interactionSockets,
    atomicSpec,
    kineticParts,
    ...(clothParts.length > 0 ? { clothParts } : {}),
    eyeSockets,
    eyeProfile,
    roomKit,
    motionProfile,
    motionFit,
    rig,
    skeleton: skel0,
    fluidContainers,
    fluidSources,
    hydroRotors,
    ...(megacityMeta ? { megacity: clonePlainJson(megacityMeta) } : {}),
    ...(baseApronMeta ? { baseApronMeta } : {}),
    ...(stripOrganicApron ? { stripOrganicApron: true } : {}),
    strippedStaticWaterVoxels: lod0.strippedStaticWaterVoxels,
    sourceDigest,
    bundleHash: bundleIndex.hashes.bundleHash,
    partGraphSummary: partGraph.diagnostics,
    partToBone: atlasLod0.partToBone || null,
  };

  if (writeCvoxFile) {
    fs.writeFileSync(cvoxPath, cvoxBytes);
  }
  fs.writeFileSync(glbPath, glbBytes);
  fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');

  let bundleManifestPath = null;
  if (options.writeBundleManifest) {
    bundleManifestPath = path.join(outDir, `${resolved.entryId}.bundle.json`);
    fs.writeFileSync(bundleManifestPath, `${JSON.stringify(bundleIndex, null, 2)}\n`, 'utf8');
  }

  return {
    entryId: resolved.entryId,
    cvoxPath: writeCvoxFile ? cvoxPath : null,
    glbPath,
    metaPath,
    bundleManifestPath,
    separateLodPaths,
    meta,
    bundleIndex,
    partGraph,
    skipped: false,
  };
}

/**
 * Batch exports assets matching filters with optional SHA-256 incremental `--resume`
 * and writes `<outDir>/manifest.json`.
 */
export async function exportBatchAssets(options = {}) {
  const outDir = path.resolve(options.outDir || path.join(REPO_ROOT, 'godot/assets/batch'));
  fs.mkdirSync(outDir, { recursive: true });

  const targets = options.targets
    ? options.targets
    : await discoverBatchTargets({
        ids: options.ids,
        strictMaterials: options.strictMaterials,
        packId: options.packId,
        category: options.category,
        limit: options.limit,
      });

  const entries = [];
  let exportedCount = 0;
  let skippedCount = 0;
  let totalGlbBytes = 0;
  let totalCvoxBytesOnDisk = 0;
  let totalVertexMode = 0;
  let totalAtlasMode = 0;

  for (const target of targets) {
    const res = await exportSingleAsset(target, {
      outDir,
      strictMaterials: options.strictMaterials,
      meshMode: options.meshMode || 'atlas',
      variant: target.variant || options.variant || 'v1',
      stripStaticWater: options.stripStaticWater !== false,
      stripOrganicApron: options.stripOrganicApron === true,
      maxGlbBytes: options.maxGlbBytes ?? DEFAULT_MAX_GLB_BYTES,
      separateLods: Boolean(options.separateLods),
      skipCvox: Boolean(options.skipCvox),
      maxCvoxBytes: options.maxCvoxBytes ?? Infinity,
      resume: Boolean(options.resume),
      saveAtlasPreviewPath:
        options.previewTargetId && target.entryId === options.previewTargetId
          ? options.saveAtlasPreviewPath
          : null,
    });

    if (res.skipped) skippedCount += 1;
    else exportedCount += 1;

    const m = res.meta;
    totalGlbBytes += m.stats?.glbBytes ?? 0;
    if (m.stats?.cvoxWritten) {
      totalCvoxBytesOnDisk += m.stats?.cvoxBytes ?? 0;
    }
    totalVertexMode += m.vertexCountVertexMode ?? 0;
    totalAtlasMode += m.vertexCountAtlasMode ?? 0;

    entries.push({
      entryId: m.entryId,
      packId: m.packId,
      nameZh: m.nameZh,
      category: m.category,
      styleVariant: m.styleVariant || 'single',
      sampleGroup: target.sampleGroup || null,
      note: target.note || null,
      meshMode: m.meshMode,
      voxelSizeMeters: m.voxelSizeMeters,
      gridDimensions: m.gridDimensions,
      solidVoxels: m.stats.solidVoxels,
      vertexCountVertexMode: m.vertexCountVertexMode,
      vertexCountAtlasMode: m.vertexCountAtlasMode,
      vertexReductionRatio: m.vertexReductionRatio,
      atlasPages: m.atlasStats?.pageCount ?? 0,
      glbBytes: m.stats.glbBytes,
      cvoxWritten: Boolean(m.stats.cvoxWritten),
      cvoxBytes: m.stats.cvoxBytes,
      cvoxOmittedReason: m.stats.cvoxOmittedReason || null,
      boneCount: m.skeleton?.boneCount ?? 0,
      fluidContainerCount: m.fluidContainers?.length ?? 0,
      hydroRotorCount: m.hydroRotors?.length ?? 0,
      eyeSocketCount: m.eyeSockets?.length ?? 0,
      hasRoomKit: Boolean(m.roomKit),
      sourceDigest: m.sourceDigest,
      skipped: res.skipped,
      files: {
        glb: `${m.entryId}.glb`,
        meta: `${m.entryId}.meta.json`,
        ...(m.stats.cvoxWritten ? { cvox: `${m.entryId}.cvox` } : {}),
      },
    });
  }

  const manifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    meshMode: options.meshMode || 'atlas',
    totalAssets: entries.length,
    exportedCount,
    skippedCount,
    totalGlbBytes,
    totalCvoxBytesOnDisk,
    aggregateVertexCountVertexMode: totalVertexMode,
    aggregateVertexCountAtlasMode: totalAtlasMode,
    aggregateVertexReductionRatio:
      totalVertexMode > 0 ? +((totalVertexMode - totalAtlasMode) / totalVertexMode).toFixed(4) : 0,
    ...(options.manifestNote ? { note: options.manifestNote } : {}),
    entries,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  return { manifestPath, manifest };
}

function parseCliArgs(argv) {
  const args = {
    spike: false,
    batch: false,
    resume: false,
    separateLods: false,
    skipCvox: false,
    maxCvoxBytes: Infinity,
    checkThreeShim: false,
    stripStaticWater: true,
    stripOrganicApron: false,
    strictMaterials: false,
    meshMode: 'atlas',
    variant: 'v1',
    id: null,
    ids: null,
    pack: null,
    category: null,
    limit: null,
    out: path.join(REPO_ROOT, 'godot/assets/spike'),
    maxGlbBytes: DEFAULT_MAX_GLB_BYTES,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--spike') {
      args.spike = true;
    } else if (tok === '--batch') {
      args.batch = true;
    } else if (tok === '--resume') {
      args.resume = true;
    } else if (tok === '--separate-lods') {
      args.separateLods = true;
    } else if (tok === '--skip-cvox') {
      args.skipCvox = true;
    } else if (tok === '--max-cvox-bytes') {
      args.maxCvoxBytes = Number(argv[++i]);
    } else if (tok === '--check-three-shim') {
      args.checkThreeShim = true;
    } else if (tok === '--strip-static-water') {
      args.stripStaticWater = true;
    } else if (tok === '--strict-materials') {
      args.strictMaterials = true;
    } else if (tok === '--no-strip-static-water') {
      args.stripStaticWater = false;
    } else if (tok === '--strip-organic-apron') {
      args.stripOrganicApron = true;
    } else if (tok === '--no-strip-organic-apron') {
      args.stripOrganicApron = false;
    } else if (tok === '--mesh-mode') {
      const mode = argv[++i];
      if (mode !== 'atlas' && mode !== 'vertex') {
        throw new Error(`Invalid --mesh-mode "${mode}" (expected "atlas" or "vertex")`);
      }
      args.meshMode = mode;
    } else if (tok === '--variant') {
      const v = argv[++i];
      if (v !== 'v1' && v !== 'v2' && v !== 'primary' && v !== 'variantB') {
        throw new Error(`Invalid --variant "${v}" (expected "v1" or "v2")`);
      }
      args.variant = v === 'v2' || v === 'variantB' ? 'v2' : 'v1';
    } else if (tok === '--id') {
      args.id = argv[++i];
    } else if (tok === '--ids') {
      args.ids = String(argv[++i] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (tok === '--pack') {
      args.pack = argv[++i];
    } else if (tok === '--category') {
      args.category = argv[++i];
    } else if (tok === '--limit') {
      args.limit = Number(argv[++i]);
    } else if (tok === '--out') {
      args.out = argv[++i];
    } else if (tok === '--max-glb-bytes') {
      args.maxGlbBytes = Number(argv[++i]);
    } else {
      throw new Error(`Unknown CLI flag: ${tok}`);
    }
  }
  return args;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));

  if (args.checkThreeShim) {
    registerThreeShim();
    const report = scanThreeImports(REPO_ROOT);
    const threeMod = await import('three');
    const v = new threeMod.Vector3(1, 2, 3);
    const ok = Boolean(v.isVector3 && threeMod.Quaternion && threeMod.Euler && threeMod.Matrix4 && threeMod.Box3 && threeMod.Color && threeMod.MathUtils);
    console.log(JSON.stringify({
      shimActive: ok,
      totalFilesScanned: report.totalFilesScanned,
      mathImportCount: report.mathImportCount,
      namespaceImportCount: report.namespaceImportCount,
      otherImportCount: report.otherImportCount,
      importedSymbols: report.importedSymbols,
      namespaceMembers: report.namespaceMembers,
      namespaceImportFiles: report.namespaceImportFiles.map((f) => f.file),
    }, null, 2));
    if (!ok) process.exitCode = 1;
    return;
  }

  if (args.batch) {
    const { manifestPath, manifest } = await exportBatchAssets({
      ids: args.ids,
      packId: args.pack,
      category: args.category,
      limit: args.limit,
      outDir: args.out,
      meshMode: args.meshMode,
      variant: args.variant,
      stripStaticWater: args.stripStaticWater,
      stripOrganicApron: args.stripOrganicApron,
      strictMaterials: args.strictMaterials,
      maxGlbBytes: args.maxGlbBytes,
      separateLods: args.separateLods,
      skipCvox: args.skipCvox,
      maxCvoxBytes: args.maxCvoxBytes,
      resume: args.resume,
    });
    console.log(JSON.stringify({ manifestPath, ...manifest }, null, 2));
    return;
  }

  if (args.spike) {
    const results = [];
    for (const spec of SPIKE_ASSETS) {
      const res = await exportSingleAsset(spec, {
        outDir: args.out,
        meshMode: args.meshMode,
        variant: args.variant,
        stripStaticWater: args.stripStaticWater,
        stripOrganicApron: args.stripOrganicApron,
        strictMaterials: args.strictMaterials,
        maxGlbBytes: args.maxGlbBytes,
        separateLods: args.separateLods,
        skipCvox: args.skipCvox,
        maxCvoxBytes: args.maxCvoxBytes,
        resume: args.resume,
      });
      results.push({
        entryId: res.entryId,
        styleVariant: res.meta.styleVariant,
        meshMode: res.meta.meshMode,
        exportedLod: res.meta.exportedLod,
        solidVoxels: res.meta.stats.solidVoxels,
        vertexCountVertexMode: res.meta.vertexCountVertexMode,
        vertexCountAtlasMode: res.meta.vertexCountAtlasMode,
        vertexReductionRatio: res.meta.vertexReductionRatio,
        lod0VertexCount: res.meta.stats.lod0VertexCount,
        exportedVertexCount: res.meta.stats.exportedVertexCount,
        cvoxBytes: res.meta.stats.cvoxBytes,
        glbBytes: res.meta.stats.glbBytes,
        boneCount: res.meta.skeleton?.boneCount ?? 0,
        fluidContainers: res.meta.fluidContainers.map((c) => ({
          id: c.id,
          fluidKind: c.fluidKind,
          initialVolumeLiters: c.initialVolumeLiters,
          watertight: c.watertight,
          firstLeakVoxel: c.firstLeakVoxel,
        })),
        strippedStaticWaterVoxels: res.meta.strippedStaticWaterVoxels,
      });
    }
    console.log(JSON.stringify({ spikeExported: results.length, outDir: path.resolve(args.out), results }, null, 2));
    return;
  }

  if (args.id) {
    const spikeMatch = SPIKE_ASSETS.find((s) => s.entryId === args.id && (!args.pack || s.packId === args.pack));
    const res = await exportSingleAsset(
      (!args.strictMaterials && spikeMatch) || { entryId: args.id, packId: args.pack },
      {
        outDir: args.out,
        meshMode: args.meshMode,
        variant: args.variant,
        stripStaticWater: args.stripStaticWater,
        stripOrganicApron: args.stripOrganicApron,
        strictMaterials: args.strictMaterials,
        maxGlbBytes: args.maxGlbBytes,
        separateLods: args.separateLods,
        skipCvox: args.skipCvox,
        maxCvoxBytes: args.maxCvoxBytes,
        resume: args.resume,
      }
    );
    console.log(JSON.stringify({
      entryId: res.entryId,
      styleVariant: res.meta.styleVariant,
      outDir: path.resolve(args.out),
      meshMode: res.meta.meshMode,
      exportedLod: res.meta.exportedLod,
      vertexCountVertexMode: res.meta.vertexCountVertexMode,
      vertexCountAtlasMode: res.meta.vertexCountAtlasMode,
      vertexReductionRatio: res.meta.vertexReductionRatio,
      stats: res.meta.stats,
    }, null, 2));
    return;
  }

  throw new Error('Specify --spike, --batch, --check-three-shim, or --id <entryId>');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('[export-assets] Fatal:', err);
    process.exitCode = 1;
  });
}
