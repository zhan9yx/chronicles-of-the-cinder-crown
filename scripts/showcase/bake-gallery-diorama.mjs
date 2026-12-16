#!/usr/bin/env node
/**
 * @file scripts/showcase/bake-gallery-diorama.mjs
 * Offline reproducible baker for the 3D Asset Gallery Option A sunlit stepped
 * micro-voxel meadow diorama.
 *
 * Uses the project's real read-only worldgen, geometry, and flora pack modules
 * ONCE offline (zero baking or pack loading at import time):
 *   - scripts/showcase/meadow-layout.mjs            (deterministic planMeadow & bounds)
 *   - src/world/generation/WorldRngStreams.js       (key-forked deterministic PRNG)
 *   - src/world/terrain/SettlementGradingSolver.js  (graded clearing heightfield & warp)
 *   - src/world/terrain/GroundMaterialBlender.js    (courtyard-to-meadow ground splatting)
 *   - src/core/asset_runtime/PackSources.js         (manifest-verified flora descriptor lookup)
 *   - src/core/geometry/VisualBuffers.js            (canonical raw buffer extraction)
 *   - src/workers/StreamingPolicy.js                (GPU byte estimation & tier limits)
 *   - src/world/ProceduralBotanicalTrees3D.js       (distant evergreen conifer accent)
 *   - src/world/InstancedMicroFoliage3D.js          (grass tufts, clover, ferns, wildflowers)
 *   - src/core/VoxelCraftKernel.js                  (26-neighbor Baked AO mossy granite outcrops)
 *
 * Outputs fixed static assets loaded at runtime with ZERO runtime procedural worldgen:
 *   - public/art/gallery-diorama.bin   (compact GDR2 binary meshes + deterministic placements)
 *   - public/art/gallery-diorama.json  (manifest, provenance & cost metadata)
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { createGradedHeightfield, phaseOf, smooth, warp } from '../../src/world/terrain/SettlementGradingSolver.js';
import { surfaceAt } from '../../src/world/terrain/GroundMaterialBlender.js';
import { buildProceduralTreeMesh3D } from '../../src/world/ProceduralBotanicalTrees3D.js';
import {
  MeadowGrassTuftArchetype,
  ThreeLeafCloverArchetype,
  WoodlandFeatheredFernArchetype,
  AutumnWildChrysanthemumArchetype,
} from '../../src/world/InstancedMicroFoliage3D.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../src/core/VoxelCraftKernel.js';
import { packSources, selectSources, readDescriptor } from '../../src/core/asset_runtime/PackSources.js';
import { visualBuffers } from '../../src/core/geometry/VisualBuffers.js';
import { estimateChunkGeometryBytes, STREAMING_TIER_LIMITS } from '../../src/workers/StreamingPolicy.js';
import { measurePlantBounds, planMeadow, quantizeStepHeight } from './meadow-layout.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const syncRequire = createRequire(import.meta.url);

export const GALLERY_DIORAMA_MAGIC_V1 = 0x31524447; // 'GDR1' little-endian
export const GALLERY_DIORAMA_VERSION_V1 = 1;
export const GALLERY_DIORAMA_MAGIC = 0x32524447; // 'GDR2' little-endian
export const GALLERY_DIORAMA_VERSION = 2;
export const GALLERY_DIORAMA_SEED = 'cinder_crown_gallery_meadow_v1';
export const CLEARING_FLAT_RADIUS_M = 14.5;
export const OBSTACLE_CLEAR_RADIUS_M = 15.5;
export const CLEARING_FLOOR_Y = -0.025;
export const OUTER_RADIUS_M = 124.0;
export const TERRACE_STEP_M = 0.25;
export const NEAR_GRID_RADIUS_M = 42.0;
export const NEAR_GRID_CELL_M = 1.25;

export const DIORAMA_PROTO_FLAGS = Object.freeze({
  IS_TERRAIN: 1,
  USE_U32: 2,
  IMPLICIT_QUADS: 4,
  PACKED_AXIS_NORMALS: 8,
  POS_UINT8_PLANAR: 16,
  POS_UINT16_PLANAR: 32,
  COLOR_PLANAR: 64,
});

export const DIORAMA_BUDGETS = Object.freeze({
  maxRawBytes: 500 * 1024,
  maxGzipBytes: 180 * 1024,
  maxDrawCalls: 2,
});

export const FLORA_READ_LIMITS = Object.freeze({
  maxPacks: 3,
  maxEntries: 6,
  maxLodStep: 12,
});

/**
 * Explicit whitelist of real V3 mastercraft flora pack entries reused by the
 * offline diorama baker. Never walks the whole catalog.
 */
export const CURATED_FLORA_SPECS = Object.freeze([
  Object.freeze({
    id: 'flora_white_oak',
    packId: 'pack_c1_flora_instanced_botany',
    entryId: 'c1_flora_summer_canopy_white_oak',
    kind: 1,
    lodStep: 6,
    liftFoliage: 1.06,
  }),
  Object.freeze({
    id: 'flora_cherry_blossom',
    packId: 'pack_c1_flora_instanced_botany',
    entryId: 'c1_flora_spring_blossom_cherry_tree',
    kind: 1,
    lodStep: 6,
    liftFoliage: 1.04,
  }),
  Object.freeze({
    id: 'flora_crimson_maple',
    packId: 'pack_c1_flora_instanced_botany',
    entryId: 'c1_flora_autumn_crimson_maple_tree',
    kind: 1,
    lodStep: 6,
    liftFoliage: 1.04,
  }),
  Object.freeze({
    id: 'flora_red_apple',
    packId: 'pack_c7_seasonal_crops_orchards_fish',
    entryId: 'c7_life_crisp_red_apple_tree',
    kind: 1,
    lodStep: 6,
    liftFoliage: 1.06,
  }),
  Object.freeze({
    id: 'flora_briar_rose',
    packId: 'pack_c1_flora_instanced_botany',
    entryId: 'c1_flora_dawn_briar_rose_bush',
    kind: 2,
    lodStep: 5,
    liftFoliage: 1.06,
  }),
  Object.freeze({
    id: 'flora_green_tea',
    packId: 'pack_c7_seasonal_crops_orchards_fish',
    entryId: 'c7_life_tender_green_tea_bush',
    kind: 2,
    lodStep: 5,
    liftFoliage: 1.06,
  }),
]);

const OUTPUT_BIN_PATH = path.join(REPO_ROOT, 'public/art/gallery-diorama.bin');
const OUTPUT_JSON_PATH = path.join(REPO_ROOT, 'public/art/gallery-diorama.json');

const AXIS_NORMALS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

const _syncDescriptorCache = new Map();

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function roundTo(v, decimals) {
  const f = Math.pow(10, decimals);
  const r = Math.round(v * f) / f;
  return r === 0 ? 0 : r;
}

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function linearToSrgbByte(linear) {
  const c = clamp(linear, 0, 1);
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.round(clamp(s, 0, 1) * 255);
}

function srgbToLinear(srgb) {
  const c = clamp(srgb, 0, 1);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hexToSrgbBytes(hex) {
  return [(hex >>> 16) & 255, (hex >>> 8) & 255, hex & 255];
}

function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function align4(n) {
  return (n + 3) & ~3;
}

function quantizeRgb(rgb, step = 4) {
  return [
    Math.round(clamp(rgb[0], 0, 255) / step) * step,
    Math.round(clamp(rgb[1], 0, 255) / step) * step,
    Math.round(clamp(rgb[2], 0, 255) / step) * step,
  ];
}

function scaleRgb(rgb, factor) {
  return [
    Math.round(clamp(rgb[0] * factor, 0, 255)),
    Math.round(clamp(rgb[1] * factor, 0, 255)),
    Math.round(clamp(rgb[2] * factor, 0, 255)),
  ];
}

function attachBounds(proto) {
  const m = measurePlantBounds(proto.positions);
  if (!m.ok) {
    throw new RangeError(`Prototype "${proto.name}" has invalid geometry: ${m.reason}`);
  }
  return {
    ...proto,
    bboxMin: [m.minX, m.minY, m.minZ],
    bboxMax: [m.maxX, m.maxY, m.maxZ],
    rootRadiusM: proto.isTerrain ? 0 : m.rootRadiusM,
    canopyRadiusM: proto.isTerrain ? 0 : m.canopyRadiusM,
    contactY: m.contactY,
    heightM: m.heightM,
  };
}

/**
 * Validate flora read limits before loading any pack descriptor.
 */
function normalizeFloraSpecs(specs, limits = {}) {
  if (!Array.isArray(specs)) {
    throw new TypeError('floraSpecs must be an array');
  }
  const maxPacks = limits.maxPacks ?? FLORA_READ_LIMITS.maxPacks;
  const maxEntries = limits.maxEntries ?? FLORA_READ_LIMITS.maxEntries;
  const maxLodStep = limits.maxLodStep ?? FLORA_READ_LIMITS.maxLodStep;

  const packSet = new Set();
  const entrySet = new Set();
  const normalized = [];

  for (let i = 0; i < specs.length; i += 1) {
    const s = specs[i];
    if (!s || typeof s !== 'object') {
      throw new TypeError(`Invalid flora spec at index ${i}`);
    }
    const packId = String(s.packId || '').trim();
    const entryId = String(s.entryId || '').trim();
    const id = String(s.id || entryId).trim();
    const lodStep = s.lodStep === undefined ? 4 : Math.floor(Number(s.lodStep));
    if (!packId || !entryId || !id) {
      throw new TypeError(`Flora spec at index ${i} requires packId and entryId`);
    }
    if (!Number.isInteger(lodStep) || lodStep < 1 || lodStep > maxLodStep) {
      throw new RangeError(`Flora spec "${id}" has invalid lodStep ${s.lodStep} (max ${maxLodStep})`);
    }
    packSet.add(packId);
    entrySet.add(`${packId}::${entryId}`);
    normalized.push({
      id,
      packId,
      entryId,
      kind: Number.isInteger(s.kind) ? s.kind : 1,
      lodStep,
      liftFoliage: Number.isFinite(s.liftFoliage) ? s.liftFoliage : 1.04,
      colorSpace: s.colorSpace === 'linear' ? 'linear' : 'srgb',
    });
  }

  const uniquePacks = Array.from(packSet).sort(compareCodePoint);
  const uniqueEntries = Array.from(entrySet).sort(compareCodePoint);
  if (uniquePacks.length > maxPacks) {
    throw new RangeError(`Flora pack read limit exceeded: requested ${uniquePacks.length} > max ${maxPacks}`);
  }
  if (uniqueEntries.length > maxEntries) {
    throw new RangeError(`Flora entry read limit exceeded: requested ${uniqueEntries.length} > max ${maxEntries}`);
  }

  return { normalized, uniquePacks, uniqueEntries, maxPacks, maxEntries };
}

function validateFloraRecord(record, packId) {
  if (!record || record.enabled === false) {
    throw new Error(`Flora pack is unknown or disabled: ${packId}`);
  }
  if (record.domain !== 'flora') {
    throw new Error(`Pack "${packId}" is not in flora domain (domain=${record.domain})`);
  }
  if (typeof record.modulePath !== 'string' || !record.modulePath.startsWith('./') || record.modulePath.includes('..')) {
    throw new Error(`Invalid flora pack modulePath for ${packId}`);
  }
}

function readFloraDescriptorSync(record) {
  const cached = _syncDescriptorCache.get(record.packId);
  if (cached) return cached;
  const absPath = fileURLToPath(record.resolvedUrl);
  const mod = syncRequire(absPath);
  const pack = mod?.pack ?? mod?.default ?? mod;
  if (pack?.packId !== record.packId || pack.domain !== 'flora' || !Array.isArray(pack.entries)) {
    throw new Error(`Flora descriptor mismatch for ${record.packId}`);
  }
  _syncDescriptorCache.set(record.packId, pack);
  return pack;
}

function selectEntriesFromPacks(packMap, uniqueEntries) {
  const resolved = new Map();
  for (let i = 0; i < uniqueEntries.length; i += 1) {
    const key = uniqueEntries[i];
    const sep = key.indexOf('::');
    const packId = key.slice(0, sep);
    const entryId = key.slice(sep + 2);
    const packInfo = packMap.get(packId);
    if (!packInfo) {
      throw new Error(`Missing loaded flora pack: ${packId}`);
    }
    const entry = packInfo.pack.entries.find((e) => e.id === entryId);
    if (!entry) {
      throw new Error(`Flora entry "${entryId}" not found in pack "${packId}"`);
    }
    if (typeof entry.buildVisual !== 'function') {
      throw new Error(`Flora entry "${entryId}" in "${packId}" lacks buildVisual()`);
    }
    resolved.set(key, {
      packId,
      packVersion: String(packInfo.pack.packVersion || packInfo.record.packVersion || '1.0.0'),
      modulePath: String(packInfo.record.modulePath || ''),
      entryId,
      entry,
    });
  }
  return resolved;
}

/**
 * Async manifest-verified flora descriptor loader using PackSources.readDescriptor.
 * Enforces explicit pack and entry caps and only reads requested flora packs.
 */
export async function loadFloraCatalogEntries(specs = CURATED_FLORA_SPECS, options = {}) {
  const { uniquePacks, uniqueEntries, maxPacks, maxEntries } = normalizeFloraSpecs(specs, options.limits);
  const allRecords = typeof options.getSources === 'function' ? options.getSources() : packSources();
  const loader = typeof options.readDescriptor === 'function' ? options.readDescriptor : readDescriptor;
  const packMap = new Map();

  for (let i = 0; i < uniquePacks.length; i += 1) {
    const packId = uniquePacks[i];
    const [record] = selectSources(allRecords, packId);
    validateFloraRecord(record, packId);
    const pack = await loader(record);
    if (pack?.packId !== record.packId || pack.domain !== 'flora' || !Array.isArray(pack.entries)) {
      throw new Error(`Flora descriptor mismatch for ${packId}`);
    }
    packMap.set(packId, { record, pack });
  }

  return {
    entries: selectEntriesFromPacks(packMap, uniqueEntries),
    packsRead: uniquePacks.length,
    entriesRead: uniqueEntries.length,
    packsList: uniquePacks,
    maxPacks,
    maxEntries,
  };
}

function loadFloraCatalogEntriesSync(specs, options = {}) {
  const { uniquePacks, uniqueEntries, maxPacks, maxEntries } = normalizeFloraSpecs(specs, options.limits);
  const allRecords = typeof options.getSources === 'function' ? options.getSources() : packSources();
  const packMap = new Map();

  for (let i = 0; i < uniquePacks.length; i += 1) {
    const packId = uniquePacks[i];
    const [record] = selectSources(allRecords, packId);
    validateFloraRecord(record, packId);
    const pack = readFloraDescriptorSync(record);
    packMap.set(packId, { record, pack });
  }

  return {
    entries: selectEntriesFromPacks(packMap, uniqueEntries),
    packsRead: uniquePacks.length,
    entriesRead: uniqueEntries.length,
    packsList: uniquePacks,
    maxPacks,
    maxEntries,
  };
}

function normalizeInjectedFloraEntries(specs, injected, limits) {
  const { uniquePacks, uniqueEntries, maxPacks, maxEntries } = normalizeFloraSpecs(specs, limits);
  const entries = new Map();

  for (let i = 0; i < uniqueEntries.length; i += 1) {
    const key = uniqueEntries[i];
    const sep = key.indexOf('::');
    const packId = key.slice(0, sep);
    const entryId = key.slice(sep + 2);
    const raw = injected instanceof Map
      ? (injected.get(key) ?? injected.get(entryId))
      : (injected[key] ?? injected[entryId]);
    if (!raw || typeof (raw.entry?.buildVisual ?? raw.buildVisual) !== 'function') {
      throw new Error(`Injected flora entry missing for ${key}`);
    }
    const entry = raw.entry ?? raw;
    entries.set(key, {
      packId: String(raw.packId || packId),
      packVersion: String(raw.packVersion || '1.0.0'),
      modulePath: String(raw.modulePath || `./flora/${packId}/index.js`),
      entryId,
      entry,
    });
  }

  return {
    entries,
    packsRead: uniquePacks.length,
    entriesRead: uniqueEntries.length,
    packsList: uniquePacks,
    maxPacks,
    maxEntries,
  };
}

/**
 * Create the deterministic sunlit fantasy-meadow graded + stepped heightfield.
 * Near-field (r <= NEAR_GRID_RADIUS_M) aligns exactly with orthogonal voxel terrace
 * cells of width NEAR_GRID_CELL_M and vertical step TERRACE_STEP_M.
 */
export function createDioramaHeightfield(seed = GALLERY_DIORAMA_SEED) {
  const phase = phaseOf(seed);
  const phaseB = phaseOf(`${seed}/ridges`);

  const natural = (x, z) => {
    const r = Math.hypot(x, z);
    const theta = Math.atan2(x, z);
    const camAngleDist = Math.abs(angleDiff(theta, 0.58));
    const cameraCorridor = 1 - smooth((camAngleDist - 0.35) / 1.05);
    const backdropBias = 1 - cameraCorridor * 0.72;

    const w1 = warp(x * 0.52, z * 0.52, phase);
    const w2 = warp(x * 0.21 + 14.3, z * 0.21 - 9.7, phaseB);
    const gentleRoll = (w1 * 0.55 + w2 * 0.45) * 1.65;

    const midRise = smooth((r - 16.5) / 46.0) * (3.5 * backdropBias + 0.95);
    const farRidgeWave = 0.68 + 0.32 * Math.sin(theta * 3.0 + 1.1) * Math.cos(theta * 2.0 - 0.4);
    const farRise = smooth((r - 64.0) / 56.0) * (9.0 * farRidgeWave * (0.45 + 0.55 * backdropBias));

    return Math.max(CLEARING_FLOOR_Y, midRise + farRise + gentleRoll * smooth((r - 15.0) / 24.0));
  };

  const roads = [
    { ax: 0, az: 0, bx: 18, bz: 26, widthM: 3.4 },
    { ax: 0, az: 0, bx: -24, bz: -18, widthM: 2.8 },
  ];

  const graded = createGradedHeightfield({
    natural,
    seed,
    pads: [
      {
        id: 'gallery_central_plinth',
        x: 0,
        z: 0,
        flatR: 15.2,
        blendM: 12.5,
        targetY: CLEARING_FLOOR_Y,
        roads,
      },
    ],
  });

  const sampleNearStep = (ix, iz) => {
    const cx = (ix + 0.5) * NEAR_GRID_CELL_M;
    const cz = (iz + 0.5) * NEAR_GRID_CELL_M;
    const r = Math.hypot(cx, cz);
    if (r <= CLEARING_FLAT_RADIUS_M + 1.0) return 0;
    const rawY = graded(cx, cz);
    return Math.max(0, Math.round((rawY - CLEARING_FLOOR_Y) / TERRACE_STEP_M));
  };

  const sampleHeight = (x, z) => {
    const r = Math.hypot(x, z);
    if (r <= CLEARING_FLAT_RADIUS_M + 0.25) return CLEARING_FLOOR_Y;
    if (r <= NEAR_GRID_RADIUS_M) {
      const ix = Math.floor(x / NEAR_GRID_CELL_M);
      const iz = Math.floor(z / NEAR_GRID_CELL_M);
      return CLEARING_FLOOR_Y + sampleNearStep(ix, iz) * TERRACE_STEP_M;
    }
    const step = r > 56.0 ? TERRACE_STEP_M * 2 : TERRACE_STEP_M;
    return quantizeStepHeight(graded(x, z), step, CLEARING_FLOOR_Y, true);
  };

  return { sampleHeight, sampleNearStep, graded, phase, roads };
}

function pushQuad(positions, normals, colors, indices, p0, p1, p2, p3, n, c0, c1 = c0, c2 = c0, c3 = c0) {
  const base = positions.length / 3;
  positions.push(
    p0[0], p0[1], p0[2],
    p1[0], p1[1], p1[2],
    p2[0], p2[1], p2[2],
    p3[0], p3[1], p3[2]
  );
  normals.push(
    n[0], n[1], n[2],
    n[0], n[1], n[2],
    n[0], n[1], n[2],
    n[0], n[1], n[2]
  );
  colors.push(
    c0[0], c0[1], c0[2],
    c1[0], c1[1], c1[2],
    c2[0], c2[1], c2[2],
    c3[0], c3[1], c3[2]
  );
  indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

/**
 * Build Option A stepped micro-voxel grass slope terrain:
 *   1. Orthogonal greedy-merged voxel terrace grid for r <= NEAR_GRID_RADIUS_M (42m)
 *      with flat horizontal treads, crisp vertical loam/moss risers, and exact flat
 *      central clearing (r <= 14.5m at y = -0.025m).
 *   2. Compact stepped polar countryside skirt from r = 39.5m out to 124m with
 *      vertical terrace bands fading smoothly into sunlit horizon fog.
 * Every emitted face is an indexed quad so GDR2 omits the index buffer entirely.
 */
export function buildTerrainPrototype(heightfield) {
  const { sampleNearStep, graded, phase, roads } = heightfield;
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  const plaza = { x: 0, z: 0, radiusM: 10.6 };
  const fieldCtx = { roads, plaza, phase, waterY: -99 };

  const colStone = [220, 212, 192];
  const colTrim = [202, 192, 166];
  const colGravel = [178, 175, 144];
  const colGrassLush = [118, 166, 78];
  const colGrassSun = [146, 184, 92];
  const colGrassShade = [92, 140, 66];
  const colHillSlope = [108, 148, 82];
  const colRiserLoam = [134, 114, 86];
  const colRiserMoss = [102, 134, 72];
  const colRiserStone = [166, 158, 140];
  const colFarRidge = [132, 166, 136];

  const computeTopColor = (x, z, y) => {
    const r = Math.hypot(x, z);
    const splat = surfaceAt(x, z, fieldCtx, y);
    const n1 = warp(x * 0.45, z * 0.45, phase + 1.7);
    const n2 = Math.sin(x * 0.14 + z * 0.11 + phase) * 0.5 + 0.5;

    let grassRgb = mixRgb(colGrassShade, colGrassLush, clamp(0.45 + n1 * 0.45, 0, 1));
    grassRgb = mixRgb(grassRgb, colGrassSun, clamp(n2 * 0.48 + clamp((y - 0.8) / 5.5, 0, 0.35), 0, 0.65));

    let rgb = [
      colStone[0] * splat.stone + colTrim[0] * splat.trim + colGravel[0] * splat.gravel + grassRgb[0] * splat.grass,
      colStone[1] * splat.stone + colTrim[1] * splat.trim + colGravel[1] * splat.gravel + grassRgb[1] * splat.grass,
      colStone[2] * splat.stone + colTrim[2] * splat.trim + colGravel[2] * splat.gravel + grassRgb[2] * splat.grass,
    ];

    if (r < 12.5) {
      const centerCalm = 1 - smooth((r - 7.5) / 5.0);
      const subtleStone = mixRgb(colStone, colTrim, 0.25 + 0.12 * n1);
      rgb = mixRgb(rgb, subtleStone, centerCalm * 0.65);
    }

    const eps = 1.5;
    const dx = (graded(x + eps, z) - graded(x - eps, z)) / (2 * eps);
    const dz = (graded(x, z + eps) - graded(x, z - eps)) / (2 * eps);
    const slope = Math.hypot(dx, dz);
    if (r > 18 && slope > 0.15) {
      rgb = mixRgb(rgb, colHillSlope, clamp((slope - 0.15) * 2.1, 0, 0.5));
    }

    const farBlend = smooth((r - 66.0) / 52.0);
    if (farBlend > 0) {
      rgb = mixRgb(rgb, colFarRidge, farBlend * 0.58);
    }

    const tone = clamp(splat.tone, 0.92, 1.07);
    return [rgb[0] * tone, rgb[1] * tone, rgb[2] * tone];
  };

  // 1. Orthogonal stepped micro-voxel terrace grid (r <= NEAR_GRID_RADIUS_M)
  const cell = NEAR_GRID_CELL_M;
  const halfCells = Math.ceil(NEAR_GRID_RADIUS_M / cell);
  const gridW = halfCells * 2;
  const steps = new Int16Array(gridW * gridW);
  steps.fill(-1);
  const topColors = new Array(gridW * gridW);
  const colorKeys = new Int32Array(gridW * gridW);
  colorKeys.fill(-1);

  for (let gz = 0; gz < gridW; gz += 1) {
    const iz = gz - halfCells;
    const cz = (iz + 0.5) * cell;
    for (let gx = 0; gx < gridW; gx += 1) {
      const ix = gx - halfCells;
      const cx = (ix + 0.5) * cell;
      if (Math.hypot(cx, cz) > NEAR_GRID_RADIUS_M) continue;
      const idx = gz * gridW + gx;
      const st = sampleNearStep(ix, iz);
      const y = CLEARING_FLOOR_Y + st * TERRACE_STEP_M;
      const qCol = quantizeRgb(computeTopColor(cx, cz, y), 12);
      steps[idx] = st;
      topColors[idx] = qCol;
      colorKeys[idx] = (st << 20) | (qCol[0] << 12) | (qCol[1] << 4) | (qCol[2] >>> 4);
    }
  }

  // Greedy-merge flat terrace tread quads (smaller max span inside clearing for dense r<=14.5 vertices).
  const visited = new Uint8Array(gridW * gridW);
  for (let gz = 0; gz < gridW; gz += 1) {
    for (let gx = 0; gx < gridW; gx += 1) {
      const startIdx = gz * gridW + gx;
      if (visited[startIdx] || steps[startIdx] < 0) continue;
      const key = colorKeys[startIdx];
      const st = steps[startIdx];
      const cx0 = (gx - halfCells + 0.5) * cell;
      const cz0 = (gz - halfCells + 0.5) * cell;
      const inClearing = st === 0 && Math.hypot(cx0, cz0) <= CLEARING_FLAT_RADIUS_M;
      const maxSpan = inClearing ? 3 : 16;

      let w = 1;
      while (gx + w < gridW && w < maxSpan) {
        const ni = gz * gridW + (gx + w);
        if (visited[ni] || colorKeys[ni] !== key) break;
        w += 1;
      }

      let h = 1;
      outer: while (gz + h < gridW && h < maxSpan) {
        for (let dx = 0; dx < w; dx += 1) {
          const ni = (gz + h) * gridW + (gx + dx);
          if (visited[ni] || colorKeys[ni] !== key) break outer;
        }
        h += 1;
      }

      for (let dz = 0; dz < h; dz += 1) {
        for (let dx = 0; dx < w; dx += 1) {
          visited[(gz + dz) * gridW + (gx + dx)] = 1;
        }
      }

      const x0 = (gx - halfCells) * cell;
      const x1 = x0 + w * cell;
      const z0 = (gz - halfCells) * cell;
      const z1 = z0 + h * cell;
      const y = CLEARING_FLOOR_Y + st * TERRACE_STEP_M;
      const c = topColors[startIdx];
      // CCW looking down from +Y: (x0,z0) -> (x0,z1) -> (x1,z1) -> (x1,z0)
      pushQuad(positions, normals, colors, indices, [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], [0, 1, 0], c);
    }
  }

  // Emit crisp vertical terrace risers along X and Z edges (greedy-merged per run).
  const riserColors = (stTop, stBot, x, z, sideShade) => {
    const r = Math.hypot(x, z);
    const isStoneEdge = r < 16.5;
    const baseTop = isStoneEdge ? colRiserStone : colRiserMoss;
    const baseBot = isStoneEdge ? scaleRgb(colRiserStone, 0.86) : colRiserLoam;
    const depth = stTop - stBot;
    const aoBot = clamp(0.86 - Math.min(depth, 4) * 0.04, 0.68, 0.88);
    return [scaleRgb(baseTop, sideShade), scaleRgb(baseBot, sideShade * aoBot)];
  };

  // Z-facing risers (edges between gz and gz+1)
  for (let dir of [1, -1]) {
    const shade = dir === 1 ? 0.96 : 0.84;
    for (let gz = 0; gz < gridW; gz += 1) {
      let gx = 0;
      while (gx < gridW) {
        const st = steps[gz * gridW + gx];
        const nz = gz + dir;
        const nSt = nz >= 0 && nz < gridW ? steps[nz * gridW + gx] : -1;
        const bot = nSt < 0 ? (st > 0 ? Math.max(0, st - 2) : -1) : nSt;
        if (st < 0 || bot < 0 || st <= bot) {
          gx += 1;
          continue;
        }
        let run = 1;
        while (gx + run < gridW) {
          const st2 = steps[gz * gridW + gx + run];
          const nSt2 = nz >= 0 && nz < gridW ? steps[nz * gridW + gx + run] : -1;
          const bot2 = nSt2 < 0 ? (st2 > 0 ? Math.max(0, st2 - 2) : -1) : nSt2;
          if (st2 !== st || bot2 !== bot) break;
          run += 1;
        }
        const x0 = (gx - halfCells) * cell;
        const x1 = x0 + run * cell;
        const zEdge = (gz - halfCells + (dir === 1 ? 1 : 0)) * cell;
        const yTop = CLEARING_FLOOR_Y + st * TERRACE_STEP_M;
        const yBot = CLEARING_FLOOR_Y + bot * TERRACE_STEP_M;
        const [cTop, cBot] = riserColors(st, bot, (x0 + x1) * 0.5, zEdge, shade);
        if (dir === 1) {
          pushQuad(positions, normals, colors, indices, [x0, yBot, zEdge], [x1, yBot, zEdge], [x1, yTop, zEdge], [x0, yTop, zEdge], [0, 0, 1], cBot, cBot, cTop, cTop);
        } else {
          pushQuad(positions, normals, colors, indices, [x1, yBot, zEdge], [x0, yBot, zEdge], [x0, yTop, zEdge], [x1, yTop, zEdge], [0, 0, -1], cBot, cBot, cTop, cTop);
        }
        gx += run;
      }
    }
  }

  // X-facing risers (edges between gx and gx+1)
  for (let dir of [1, -1]) {
    const shade = dir === 1 ? 0.92 : 0.80;
    for (let gx = 0; gx < gridW; gx += 1) {
      let gz = 0;
      while (gz < gridW) {
        const st = steps[gz * gridW + gx];
        const nx = gx + dir;
        const nSt = nx >= 0 && nx < gridW ? steps[gz * gridW + nx] : -1;
        const bot = nSt < 0 ? (st > 0 ? Math.max(0, st - 2) : -1) : nSt;
        if (st < 0 || bot < 0 || st <= bot) {
          gz += 1;
          continue;
        }
        let run = 1;
        while (gz + run < gridW) {
          const st2 = steps[(gz + run) * gridW + gx];
          const nSt2 = nx >= 0 && nx < gridW ? steps[(gz + run) * gridW + nx] : -1;
          const bot2 = nSt2 < 0 ? (st2 > 0 ? Math.max(0, st2 - 2) : -1) : nSt2;
          if (st2 !== st || bot2 !== bot) break;
          run += 1;
        }
        const z0 = (gz - halfCells) * cell;
        const z1 = z0 + run * cell;
        const xEdge = (gx - halfCells + (dir === 1 ? 1 : 0)) * cell;
        const yTop = CLEARING_FLOOR_Y + st * TERRACE_STEP_M;
        const yBot = CLEARING_FLOOR_Y + bot * TERRACE_STEP_M;
        const [cTop, cBot] = riserColors(st, bot, xEdge, (z0 + z1) * 0.5, shade);
        if (dir === 1) {
          pushQuad(positions, normals, colors, indices, [xEdge, yBot, z1], [xEdge, yBot, z0], [xEdge, yTop, z0], [xEdge, yTop, z1], [1, 0, 0], cBot, cBot, cTop, cTop);
        } else {
          pushQuad(positions, normals, colors, indices, [xEdge, yBot, z0], [xEdge, yBot, z1], [xEdge, yTop, z1], [xEdge, yTop, z0], [-1, 0, 0], cBot, cBot, cTop, cTop);
        }
        gz += run;
      }
    }
  }

  // 2. Stepped polar outer countryside skirt (r = 39.5m .. 124m)
  const outerRings = [39.5, 45.0, 52.0, 60.0, 70.0, 82.0, 95.0, 109.0, OUTER_RADIUS_M];
  const segments = 48;
  const ringHeights = [];
  for (let ri = 0; ri < outerRings.length - 1; ri += 1) {
    const rMid = (outerRings[ri] + outerRings[ri + 1]) * 0.5;
    const step = rMid > 56.0 ? TERRACE_STEP_M * 2 : TERRACE_STEP_M;
    const row = new Float32Array(segments);
    for (let si = 0; si < segments; si += 1) {
      const ang = ((si + 0.5) / segments) * Math.PI * 2;
      row[si] = quantizeStepHeight(graded(Math.sin(ang) * rMid, Math.cos(ang) * rMid), step, CLEARING_FLOOR_Y, true);
    }
    ringHeights.push(row);
  }

  for (let ri = 0; ri < outerRings.length - 1; ri += 1) {
    const r0 = outerRings[ri];
    const r1 = outerRings[ri + 1];
    const rMid = (r0 + r1) * 0.5;
    const seamDrop = ri === 0 ? 0.05 : 0;
    for (let si = 0; si < segments; si += 1) {
      const a0 = (si / segments) * Math.PI * 2;
      const a1 = ((si + 1) / segments) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      const s0 = Math.sin(a0), c0 = Math.cos(a0);
      const s1 = Math.sin(a1), c1 = Math.cos(a1);
      const y = ringHeights[ri][si];
      const yIn = Math.max(CLEARING_FLOOR_Y - 0.08, y - seamDrop);
      const col = quantizeRgb(computeTopColor(Math.sin(aMid) * rMid, Math.cos(aMid) * rMid, y), 12);

      // Flat stepped ring tread (CCW from +Y: inner-0 -> outer-0 -> outer-1 -> inner-1)
      pushQuad(
        positions, normals, colors, indices,
        [s0 * r0, yIn, c0 * r0],
        [s0 * r1, y, c0 * r1],
        [s1 * r1, y, c1 * r1],
        [s1 * r0, yIn, c1 * r0],
        [0, 1, 0],
        col
      );

      // Radial vertical riser facing inward when this ring rises above previous ring
      if (ri > 0) {
        const prevY = ringHeights[ri - 1][si];
        if (Math.abs(y - prevY) > 0.01) {
          const yLo = Math.min(y, prevY);
          const yHi = Math.max(y, prevY);
          const nx = -Math.sin(aMid) * (y > prevY ? 1 : -1);
          const nz = -Math.cos(aMid) * (y > prevY ? 1 : -1);
          const farBlend = smooth((r0 - 60.0) / 55.0);
          const cTop = mixRgb(colRiserMoss, colFarRidge, farBlend * 0.6).map(Math.round);
          const cBot = mixRgb(scaleRgb(colRiserLoam, 0.85), colFarRidge, farBlend * 0.55).map(Math.round);
          if (y > prevY) {
            pushQuad(
              positions, normals, colors, indices,
              [s1 * r0, yLo, c1 * r0],
              [s0 * r0, yLo, c0 * r0],
              [s0 * r0, yHi, c0 * r0],
              [s1 * r0, yHi, c1 * r0],
              [nx, 0, nz],
              cBot, cBot, cTop, cTop
            );
          } else {
            pushQuad(
              positions, normals, colors, indices,
              [s0 * r0, yLo, c0 * r0],
              [s1 * r0, yLo, c1 * r0],
              [s1 * r0, yHi, c1 * r0],
              [s0 * r0, yHi, c0 * r0],
              [nx, 0, nz],
              cBot, cBot, cTop, cTop
            );
          }
        }
      }
    }
  }

  return attachBounds({
    name: 'terrain_stepped_meadow',
    kind: 0,
    isTerrain: true,
    sourceKind: 'procedural_stepped_terrain',
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    colorsSrgb: new Uint8Array(colors),
    indices: new Uint32Array(indices),
  });
}

function mergeVisualBufferRows(name, kind, rows, { liftFoliage = 1.04, sourceMeta = null, yOffset = 0 } = {}) {
  let totalVerts = 0;
  let totalIdx = 0;
  for (let i = 0; i < rows.length; i += 1) {
    totalVerts += rows[i].positions.length / 3;
    totalIdx += rows[i].indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colorsSrgb = new Uint8Array(totalVerts * 3);
  const indices = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    const vCount = row.positions.length / 3;
    if (yOffset === 0) {
      positions.set(row.positions, vOff * 3);
    } else {
      for (let i = 0; i < vCount; i += 1) {
        const so = i * 3;
        const doff = (vOff + i) * 3;
        positions[doff] = row.positions[so];
        positions[doff + 1] = row.positions[so + 1] + yOffset;
        positions[doff + 2] = row.positions[so + 2];
      }
    }
    normals.set(row.normals, vOff * 3);
    if (row.colors) {
      const stride = row.colors.length === vCount * 4 ? 4 : 3;
      for (let i = 0; i < vCount; i += 1) {
        const so = i * stride;
        const doff = (vOff + i) * 3;
        const lr = row.colors[so];
        const lg = row.colors[so + 1];
        const lb = row.colors[so + 2];
        const isGreenish = lg > lr * 1.05 && lg > lb * 1.08;
        const gain = isGreenish ? liftFoliage : 1.02;
        colorsSrgb[doff] = linearToSrgbByte(lr * gain);
        colorsSrgb[doff + 1] = linearToSrgbByte(lg * gain);
        colorsSrgb[doff + 2] = linearToSrgbByte(lb * gain);
      }
    } else {
      colorsSrgb.fill(200, vOff * 3, (vOff + vCount) * 3);
    }
    for (let k = 0; k < row.indices.length; k += 1) {
      indices[iOff + k] = vOff + row.indices[k];
    }
    vOff += vCount;
    iOff += row.indices.length;
  }

  return attachBounds({
    name,
    kind,
    isTerrain: false,
    sourceKind: 'flora_pack',
    sourceMeta,
    positions,
    normals,
    colorsSrgb,
    indices,
  });
}

function extractFloraEntryPrototype(resolvedEntry, spec, cache) {
  const cacheKey = `${resolvedEntry.packId}::${resolvedEntry.entryId}::${spec.lodStep}`;
  const existing = cache.get(cacheKey);
  if (existing) {
    existing.reuseCount += 1;
    return existing;
  }

  const { entry } = resolvedEntry;
  let capturedGrid = null;
  let handle = null;
  let sourceVertices = 0;
  let rows = null;
  let baseMinY = 0;
  let yOffset = 0;

  try {
    handle = entry.buildVisual({
      lodLevel: 2,
      lod: 2,
      inspectGrid: (g, nodeName) => {
        if (!capturedGrid && (nodeName === 'root' || !nodeName)) {
          capturedGrid = g;
        }
      },
    });
    const baseRows = visualBuffers(handle, { mirrored: false, colorSpace: spec.colorSpace });
    sourceVertices = baseRows.reduce((sum, r) => sum + r.positions.length / 3, 0);
    baseMinY = baseRows.reduce((mn, r) => Math.min(mn, r.bounds.min.y), Infinity);
    if (!Number.isFinite(baseMinY)) baseMinY = 0;

    if (capturedGrid && spec.lodStep > 4 && typeof capturedGrid.meshWithBakedAO === 'function') {
      const meshed = capturedGrid.meshWithBakedAO({
        lodStep: spec.lodStep,
        aoStrength: 1.0,
        heightGroundShade: 0.10,
        pivotOrigin: 'feet_bottom_center',
      });
      rows = visualBuffers({ object3D: { buffers: meshed.buffers } }, { mirrored: false, colorSpace: 'srgb' });
      const remeshedMinY = rows.reduce((mn, r) => Math.min(mn, r.bounds.min.y), Infinity);
      if (Number.isFinite(remeshedMinY)) {
        // Preserve the entry's authored submerged-root offset from baseRows.
        yOffset = baseMinY - remeshedMinY;
      }
    } else {
      rows = baseRows;
    }
  } finally {
    if (handle && typeof handle.dispose === 'function') {
      handle.dispose();
    }
  }

  const merged = mergeVisualBufferRows(spec.entryId, spec.kind, rows, {
    liftFoliage: spec.liftFoliage,
    yOffset,
    sourceMeta: {
      packId: resolvedEntry.packId,
      packVersion: resolvedEntry.packVersion,
      modulePath: resolvedEntry.modulePath,
      entryId: resolvedEntry.entryId,
      craftTier: String(entry.craftTier || 'v2_sculpted'),
      lodStep: spec.lodStep,
      sourceVertices,
    },
  });
  // Entries with feet_bottom_center and negative bounds.min.y author submerged roots below y=0.
  const hasSubmergedRoots =
    entry.pivotOrigin === 'feet_bottom_center' &&
    typeof entry.bounds?.min?.y === 'number' &&
    entry.bounds.min.y < -1e-4;
  const proto = hasSubmergedRoots ? { ...merged, contactY: 0 } : merged;

  const cached = {
    cacheKey,
    proto,
    prototypeIndex: -1,
    reuseCount: 0,
    buildCount: 1,
    placementCount: 0,
  };
  cache.set(cacheKey, cached);
  return cached;
}

function extractLinearGroupPrototype(name, kind, group, { liftFoliage = 1.18, yShift = 0 } = {}) {
  group.updateMatrixWorld(true);
  const posList = [];
  const normList = [];
  const colList = [];
  const idxList = [];
  let vertOffset = 0;

  const vPos = new THREE.Vector3();
  const vNorm = new THREE.Vector3();
  const normMat = new THREE.Matrix3();

  group.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    const geo = child.geometry;
    const posAttr = geo.getAttribute('position');
    if (!posAttr || posAttr.count === 0) return;

    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const normAttr = geo.getAttribute('normal');
    const colAttr = geo.getAttribute('color');
    const idxAttr = geo.index;

    normMat.getNormalMatrix(child.matrixWorld);

    for (let i = 0; i < posAttr.count; i += 1) {
      vPos.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
      vNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normMat).normalize();
      posList.push(vPos.x, vPos.y + yShift, vPos.z);
      normList.push(vNorm.x, vNorm.y, vNorm.z);

      let lr = 0.5, lg = 0.5, lb = 0.5;
      if (colAttr) {
        lr = colAttr.getX(i);
        lg = colAttr.getY(i);
        lb = colAttr.getZ(i);
      }
      const isGreenish = lg > lr * 1.05 && lg > lb * 1.1;
      const gain = isGreenish ? liftFoliage : 1.08;
      colList.push(linearToSrgbByte(lr * gain), linearToSrgbByte(lg * gain), linearToSrgbByte(lb * gain));
    }

    if (idxAttr) {
      for (let i = 0; i < idxAttr.count; i += 1) idxList.push(vertOffset + idxAttr.getX(i));
    } else {
      for (let i = 0; i < posAttr.count; i += 1) idxList.push(vertOffset + i);
    }
    vertOffset += posAttr.count;
  });

  group.traverse((c) => {
    if (c.isMesh && c.geometry) c.geometry.dispose();
  });

  return attachBounds({
    name,
    kind,
    isTerrain: false,
    sourceKind: 'procedural_botanical',
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    colorsSrgb: new Uint8Array(colList),
    indices: new Uint32Array(idxList),
  });
}

function buildMossyBoulderPrototype(name, variantSeed, dims) {
  const { sx, sy, sz, voxelSize } = dims;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: voxelSize });
  const cx = (sx - 1) * 0.5;
  const cz = (sz - 1) * 0.5;
  const rx = sx * 0.44;
  const ry = sy * 0.84;
  const rz = sz * 0.44;

  const stonePalette = [0x90968f, 0x838a84, 0x9ea39a, 0x79807c];
  const mossPalette = [0x6f9946, 0x7eab4d, 0x628c3e];

  for (let x = 0; x < sx; x += 1) {
    for (let z = 0; z < sz; z += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const wobble =
        0.16 * Math.sin(x * 0.72 + variantSeed) * Math.cos(z * 0.68 - variantSeed * 0.5) +
        0.1 * Math.cos((x + z) * 0.48 + variantSeed * 1.3);
      const horiz = nx * nx + nz * nz + wobble;
      if (horiz > 1.0) continue;

      const maxH = Math.max(1, Math.round(ry * Math.sqrt(Math.max(0, 1 - horiz * 0.92))));
      for (let y = 0; y < Math.min(sy, maxH); y += 1) {
        const isTopMoss = y >= maxH - 1 && y >= 1 && (nx + wobble < 0.45);
        const hHash = Math.abs((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ variantSeed);
        const hex = isTopMoss
          ? mossPalette[hHash % mossPalette.length]
          : stonePalette[hHash % stonePalette.length];
        grid.set(x, y, z, hex, isTopMoss ? 'moss' : 'stone');
      }
    }
  }

  const handle = buildCraftAssetHandle(name, grid, { lodLevel: 0 });
  const raw = handle.object3D?.buffers?.[0];
  const positions = new Float32Array(raw.positions.length);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < raw.positions.length; i += 3) {
    if (raw.positions[i] < minX) minX = raw.positions[i];
    if (raw.positions[i] > maxX) maxX = raw.positions[i];
    if (raw.positions[i + 1] < minY) minY = raw.positions[i + 1];
    if (raw.positions[i + 2] < minZ) minZ = raw.positions[i + 2];
    if (raw.positions[i + 2] > maxZ) maxZ = raw.positions[i + 2];
  }
  const midX = (minX + maxX) * 0.5;
  const midZ = (minZ + maxZ) * 0.5;
  for (let i = 0; i < raw.positions.length; i += 3) {
    positions[i] = raw.positions[i] - midX;
    positions[i + 1] = raw.positions[i + 1] - minY;
    positions[i + 2] = raw.positions[i + 2] - midZ;
  }

  const normals = new Float32Array(raw.normals);
  const colorsSrgb = new Uint8Array(raw.colors.length);
  for (let i = 0; i < raw.colors.length; i += 1) {
    colorsSrgb[i] = Math.round(clamp(raw.colors[i], 0, 1) * 255);
  }
  const indices = new Uint32Array(raw.indices);
  handle.dispose();

  return attachBounds({
    name,
    kind: 3,
    isTerrain: false,
    sourceKind: 'voxel_craft_kernel',
    positions,
    normals,
    colorsSrgb,
    indices,
  });
}

function buildFoliageTuftPrototype(name, ArchetypeCls, tintHex, scaleMul = 1.0) {
  const inst = new ArchetypeCls();
  const geo = inst.buildGeometry();
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  const posAttr = geo.getAttribute('position');
  const normAttr = geo.getAttribute('normal');
  const colAttr = geo.getAttribute('color');
  const idxAttr = geo.index;

  const tintRgb = hexToSrgbBytes(tintHex).map((b) => srgbToLinear(b / 255));
  const positions = new Float32Array(posAttr.count * 3);
  const normals = new Float32Array(posAttr.count * 3);
  const colorsSrgb = new Uint8Array(posAttr.count * 3);

  for (let i = 0; i < posAttr.count; i += 1) {
    positions[i * 3] = posAttr.getX(i) * scaleMul;
    positions[i * 3 + 1] = posAttr.getY(i) * scaleMul;
    positions[i * 3 + 2] = posAttr.getZ(i) * scaleMul;
    normals[i * 3] = normAttr.getX(i);
    normals[i * 3 + 1] = normAttr.getY(i);
    normals[i * 3 + 2] = normAttr.getZ(i);

    const aoR = colAttr ? colAttr.getX(i) : 1;
    const aoG = colAttr ? colAttr.getY(i) : 1;
    const aoB = colAttr ? colAttr.getZ(i) : 1;

    const chroma = Math.max(aoR, aoG, aoB) - Math.min(aoR, aoG, aoB);
    if (chroma > 0.12) {
      colorsSrgb[i * 3] = linearToSrgbByte(srgbToLinear(clamp(aoR, 0, 1)) * 1.12);
      colorsSrgb[i * 3 + 1] = linearToSrgbByte(srgbToLinear(clamp(aoG, 0, 1)) * 1.12);
      colorsSrgb[i * 3 + 2] = linearToSrgbByte(srgbToLinear(clamp(aoB, 0, 1)) * 1.12);
    } else {
      const ao = clamp((aoR + aoG + aoB) / 3, 0.25, 1.15);
      colorsSrgb[i * 3] = linearToSrgbByte(tintRgb[0] * ao * 1.25);
      colorsSrgb[i * 3 + 1] = linearToSrgbByte(tintRgb[1] * ao * 1.25);
      colorsSrgb[i * 3 + 2] = linearToSrgbByte(tintRgb[2] * ao * 1.25);
    }
  }

  let indices;
  if (idxAttr) {
    indices = new Uint32Array(idxAttr.count);
    for (let i = 0; i < idxAttr.count; i += 1) indices[i] = idxAttr.getX(i);
  } else {
    indices = new Uint32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i += 1) indices[i] = i;
  }

  return attachBounds({
    name,
    kind: 4,
    isTerrain: false,
    sourceKind: 'instanced_micro_foliage',
    positions,
    normals,
    colorsSrgb,
    indices,
  });
}

function classifyAxisNormal(nx, ny, nz) {
  const len = Math.hypot(nx, ny, nz);
  if (len < 1e-6) return -1;
  const ux = nx / len;
  const uy = ny / len;
  const uz = nz / len;
  for (let i = 0; i < 6; i += 1) {
    const a = AXIS_NORMALS[i];
    if (ux * a[0] + uy * a[1] + uz * a[2] >= 0.999) return i;
  }
  return -1;
}

/**
 * Losslessly reorder vertices within each independent 4-vertex quad so its two
 * triangles always serialize as implicit indices `[0, 1, 2, 0, 2, 3]` while
 * preserving exact outward winding and AO diagonal split.
 */
function tryCanonicalizeQuads(proto) {
  const vCount = proto.positions.length / 3;
  const iCount = proto.indices.length;
  if (vCount === 0 || vCount % 4 !== 0 || iCount !== (vCount / 4) * 6) return null;

  const qCount = vCount / 4;
  const outPos = new Float32Array(proto.positions.length);
  const outNorm = new Float32Array(proto.normals.length);
  const outCol = new Uint8Array(proto.colorsSrgb.length);

  for (let q = 0; q < qCount; q += 1) {
    const baseV = q * 4;
    const baseI = q * 6;
    const t1 = [proto.indices[baseI], proto.indices[baseI + 1], proto.indices[baseI + 2]];
    const t2 = [proto.indices[baseI + 3], proto.indices[baseI + 4], proto.indices[baseI + 5]];
    for (let k = 0; k < 3; k += 1) {
      if (t1[k] < baseV || t1[k] >= baseV + 4 || t2[k] < baseV || t2[k] >= baseV + 4) {
        return null;
      }
    }
    // Find shared edge (u -> v in t1) and (v -> u in t2) so (u, w1, v) + (u, v, w2) forms canonical quad [u, w1, v, w2].
    let order = null;
    for (let e1 = 0; e1 < 3 && !order; e1 += 1) {
      const a = t1[e1];
      const b = t1[(e1 + 1) % 3];
      const c = t1[(e1 + 2) % 3];
      for (let e2 = 0; e2 < 3; e2 += 1) {
        if (t2[e2] === a && t2[(e2 + 1) % 3] === c) {
          const d = t2[(e2 + 2) % 3];
          if (d !== a && d !== b && d !== c && a !== b && b !== c && a !== c) {
            order = [a, b, c, d];
            break;
          }
        }
      }
    }
    if (!order) return null;

    for (let c = 0; c < 4; c += 1) {
      const src = order[c] * 3;
      const dst = (baseV + c) * 3;
      outPos[dst] = proto.positions[src];
      outPos[dst + 1] = proto.positions[src + 1];
      outPos[dst + 2] = proto.positions[src + 2];
      outNorm[dst] = proto.normals[src];
      outNorm[dst + 1] = proto.normals[src + 1];
      outNorm[dst + 2] = proto.normals[src + 2];
      outCol[dst] = proto.colorsSrgb[src];
      outCol[dst + 1] = proto.colorsSrgb[src + 1];
      outCol[dst + 2] = proto.colorsSrgb[src + 2];
    }
  }

  return { positions: outPos, normals: outNorm, colorsSrgb: outCol };
}

function detectExactAxisSteps(positions, axisOffset, minVal, span) {
  if (span < 1e-6) return 1;
  const vCount = positions.length / 3;
  const uniq = [];
  const seen = new Set();
  for (let i = 0; i < vCount; i += 1) {
    const k = Math.round((positions[i * 3 + axisOffset] - minVal) * 10000);
    if (!seen.has(k)) {
      seen.add(k);
      uniq.push(positions[i * 3 + axisOffset] - minVal);
      if (uniq.length > 256) return 0;
    }
  }
  if (uniq.length <= 1) return 1;
  uniq.sort((a, b) => a - b);
  let minGap = Infinity;
  for (let i = 1; i < uniq.length; i += 1) {
    const g = uniq[i] - uniq[i - 1];
    if (g > 1e-4 && g < minGap) minGap = g;
  }
  if (!Number.isFinite(minGap) || minGap <= 0) return 0;
  const steps = Math.round(span / minGap);
  if (steps < 1 || steps > 255) return 0;
  const inv = span / steps;
  for (let i = 0; i < vCount; i += 1) {
    const rel = positions[i * 3 + axisOffset] - minVal;
    const q = Math.round(rel / inv);
    if (q < 0 || q > steps || Math.abs(q * inv - rel) > 5e-4) {
      return 0;
    }
  }
  return steps;
}

function encodePrototypeV2(proto) {
  const F = DIORAMA_PROTO_FLAGS;
  const vCount = proto.positions.length / 3;
  const iCount = proto.indices.length;

  const quad = tryCanonicalizeQuads(proto);
  const implicitQuads = quad !== null;
  const pos = quad ? quad.positions : proto.positions;
  const norm = quad ? quad.normals : proto.normals;
  const col = quad ? quad.colorsSrgb : proto.colorsSrgb;

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  if (vCount === 0) {
    minX = minY = minZ = maxX = maxY = maxZ = 0;
  }
  const fMinX = Math.fround(minX);
  const fMinY = Math.fround(minY);
  const fMinZ = Math.fround(minZ);
  const fMaxX = Math.fround(maxX);
  const fMaxY = Math.fround(maxY);
  const fMaxZ = Math.fround(maxZ);
  const spanX = Math.max(0, fMaxX - fMinX);
  const spanY = Math.max(0, fMaxY - fMinY);
  const spanZ = Math.max(0, fMaxZ - fMinZ);

  const stepsX = vCount > 0 ? detectExactAxisSteps(pos, 0, fMinX, spanX) : 1;
  const stepsY = vCount > 0 ? detectExactAxisSteps(pos, 1, fMinY, spanY) : 1;
  const stepsZ = vCount > 0 ? detectExactAxisSteps(pos, 2, fMinZ, spanZ) : 1;
  const useU8Planar = vCount > 0 && stepsX > 0 && stepsY > 0 && stepsZ > 0;

  let maxPosErr = 0;
  let posPayload;
  if (useU8Planar) {
    posPayload = new Uint8Array(vCount * 3);
    const invX = spanX > 0 ? stepsX / spanX : 0;
    const invY = spanY > 0 ? stepsY / spanY : 0;
    const invZ = spanZ > 0 ? stepsZ / spanZ : 0;
    for (let i = 0; i < vCount; i += 1) {
      const o = i * 3;
      const qx = clamp(Math.round((pos[o] - fMinX) * invX), 0, stepsX);
      const qy = clamp(Math.round((pos[o + 1] - fMinY) * invY), 0, stepsY);
      const qz = clamp(Math.round((pos[o + 2] - fMinZ) * invZ), 0, stepsZ);
      posPayload[i] = qx;
      posPayload[vCount + i] = qy;
      posPayload[vCount * 2 + i] = qz;
      const dx = (fMinX + (qx / stepsX) * spanX) - pos[o];
      const dy = (fMinY + (qy / stepsY) * spanY) - pos[o + 1];
      const dz = (fMinZ + (qz / stepsZ) * spanZ) - pos[o + 2];
      const err = Math.hypot(dx, dy, dz);
      if (err > maxPosErr) maxPosErr = err;
    }
  } else {
    posPayload = new Uint8Array(vCount * 6);
    const invX = spanX > 0 ? 65535 / spanX : 0;
    const invY = spanY > 0 ? 65535 / spanY : 0;
    const invZ = spanZ > 0 ? 65535 / spanZ : 0;
    for (let i = 0; i < vCount; i += 1) {
      const o = i * 3;
      const qx = clamp(Math.round((pos[o] - fMinX) * invX), 0, 65535);
      const qy = clamp(Math.round((pos[o + 1] - fMinY) * invY), 0, 65535);
      const qz = clamp(Math.round((pos[o + 2] - fMinZ) * invZ), 0, 65535);
      posPayload[i] = qx & 255;
      posPayload[vCount + i] = qx >>> 8;
      posPayload[vCount * 2 + i] = qy & 255;
      posPayload[vCount * 3 + i] = qy >>> 8;
      posPayload[vCount * 4 + i] = qz & 255;
      posPayload[vCount * 5 + i] = qz >>> 8;
      const dx = (fMinX + (qx / 65535) * spanX) - pos[o];
      const dy = (fMinY + (qy / 65535) * spanY) - pos[o + 1];
      const dz = (fMinZ + (qz / 65535) * spanZ) - pos[o + 2];
      const err = Math.hypot(dx, dy, dz);
      if (err > maxPosErr) maxPosErr = err;
    }
  }

  let packedAxisNormals = vCount > 0;
  let normPayload;
  if (packedAxisNormals && implicitQuads) {
    const qCount = vCount / 4;
    const codes = new Uint8Array(qCount);
    for (let q = 0; q < qCount; q += 1) {
      const base = q * 12;
      const code = classifyAxisNormal(norm[base], norm[base + 1], norm[base + 2]);
      if (code < 0) {
        packedAxisNormals = false;
        break;
      }
      for (let c = 1; c < 4; c += 1) {
        if (classifyAxisNormal(norm[base + c * 3], norm[base + c * 3 + 1], norm[base + c * 3 + 2]) !== code) {
          packedAxisNormals = false;
          break;
        }
      }
      if (!packedAxisNormals) break;
      codes[q] = code;
    }
    if (packedAxisNormals) normPayload = codes;
  } else if (packedAxisNormals) {
    const codes = new Uint8Array(vCount);
    for (let i = 0; i < vCount; i += 1) {
      const o = i * 3;
      const code = classifyAxisNormal(norm[o], norm[o + 1], norm[o + 2]);
      if (code < 0) {
        packedAxisNormals = false;
        break;
      }
      codes[i] = code;
    }
    if (packedAxisNormals) normPayload = codes;
  }

  if (!packedAxisNormals) {
    const qNorm = new Int8Array(vCount * 3);
    for (let i = 0; i < vCount; i += 1) {
      const o = i * 3;
      const nx = norm[o], ny = norm[o + 1], nz = norm[o + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      qNorm[o] = Math.round(clamp(nx / len, -1, 1) * 127);
      qNorm[o + 1] = Math.round(clamp(ny / len, -1, 1) * 127);
      qNorm[o + 2] = Math.round(clamp(nz / len, -1, 1) * 127);
    }
    normPayload = new Uint8Array(qNorm.buffer);
  }

  const colPayload = new Uint8Array(vCount * 3);
  for (let i = 0; i < vCount; i += 1) {
    const o = i * 3;
    colPayload[i] = col[o];
    colPayload[vCount + i] = col[o + 1];
    colPayload[vCount * 2 + i] = col[o + 2];
  }

  const useU32 = vCount > 65535;
  const idxArr = implicitQuads ? null : (useU32 ? new Uint32Array(proto.indices) : new Uint16Array(proto.indices));

  const flags =
    (proto.isTerrain ? F.IS_TERRAIN : 0) |
    (useU32 ? F.USE_U32 : 0) |
    (implicitQuads ? F.IMPLICIT_QUADS : 0) |
    (packedAxisNormals ? F.PACKED_AXIS_NORMALS : 0) |
    (useU8Planar ? F.POS_UINT8_PLANAR : F.POS_UINT16_PLANAR) |
    F.COLOR_PLANAR;

  const stepsBytes = useU8Planar ? 4 : 0;
  const posBytes = align4(posPayload.byteLength);
  const normBytes = align4(normPayload.byteLength);
  const colBytes = align4(colPayload.byteLength);
  const idxBytes = idxArr ? align4(idxArr.byteLength) : 0;

  return {
    proto,
    vCount,
    iCount,
    flags,
    bboxMin: [fMinX, fMinY, fMinZ],
    bboxMax: [fMaxX, fMaxY, fMaxZ],
    steps: useU8Planar ? [stepsX, stepsY, stepsZ] : null,
    posPayload,
    normPayload,
    colPayload,
    idxArr,
    stepsBytes,
    posBytes,
    normBytes,
    colBytes,
    idxBytes,
    totalBytes: 52 + stepsBytes + posBytes + normBytes + colBytes + idxBytes,
    maxPosErr,
    encoding: `${useU8Planar ? 'u8grid' : 'u16planar'}+${packedAxisNormals ? 'axisn' : 'i8n'}+${implicitQuads ? 'quad' : 'idx'}`,
  };
}

function serializeDioramaBinaryV1(prototypes, placements, header) {
  const encodedProtos = prototypes.map((proto) => {
    const vCount = proto.positions.length / 3;
    const iCount = proto.indices.length;
    const useU32 = vCount > 65535;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < proto.positions.length; i += 3) {
      const x = proto.positions[i], y = proto.positions[i + 1], z = proto.positions[i + 2];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
    const spanX = Math.max(1e-5, maxX - minX);
    const spanY = Math.max(1e-5, maxY - minY);
    const spanZ = Math.max(1e-5, maxZ - minZ);
    const qPos = new Uint16Array(vCount * 3);
    const qNorm = new Int8Array(vCount * 3);
    const qCol = new Uint8Array(proto.colorsSrgb);
    for (let i = 0; i < vCount; i += 1) {
      const o = i * 3;
      qPos[o] = Math.round(clamp((proto.positions[o] - minX) / spanX, 0, 1) * 65535);
      qPos[o + 1] = Math.round(clamp((proto.positions[o + 1] - minY) / spanY, 0, 1) * 65535);
      qPos[o + 2] = Math.round(clamp((proto.positions[o + 2] - minZ) / spanZ, 0, 1) * 65535);
      const nx = proto.normals[o], ny = proto.normals[o + 1], nz = proto.normals[o + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      qNorm[o] = Math.round(clamp(nx / len, -1, 1) * 127);
      qNorm[o + 1] = Math.round(clamp(ny / len, -1, 1) * 127);
      qNorm[o + 2] = Math.round(clamp(nz / len, -1, 1) * 127);
    }
    const idxArr = useU32 ? new Uint32Array(proto.indices) : new Uint16Array(proto.indices);
    const posBytes = align4(qPos.byteLength);
    const normBytes = align4(qNorm.byteLength);
    const colBytes = align4(qCol.byteLength);
    const idxBytes = align4(idxArr.byteLength);
    return {
      proto, vCount, iCount, useU32,
      bboxMin: [minX, minY, minZ],
      bboxMax: [maxX, maxY, maxZ],
      qPos, qNorm, qCol, idxArr,
      posBytes, normBytes, colBytes, idxBytes,
      totalBytes: 40 + posBytes + normBytes + colBytes + idxBytes,
    };
  });

  const totalBytes = 32 + encodedProtos.reduce((s, p) => s + p.totalBytes, 0) + placements.length * 28;
  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  view.setUint32(0, GALLERY_DIORAMA_MAGIC_V1, true);
  view.setUint32(4, GALLERY_DIORAMA_VERSION_V1, true);
  view.setUint32(8, encodedProtos.length, true);
  view.setUint32(12, placements.length, true);
  view.setFloat32(16, header.clearingFlatRadiusM, true);
  view.setFloat32(20, header.obstacleClearRadiusM, true);
  view.setFloat32(24, header.clearingFloorY, true);
  view.setFloat32(28, header.outerRadiusM, true);

  let offset = 32;
  for (const ep of encodedProtos) {
    view.setUint32(offset + 0, ep.vCount, true);
    view.setUint32(offset + 4, ep.iCount, true);
    view.setUint32(offset + 8, (ep.proto.isTerrain ? 1 : 0) | (ep.useU32 ? 2 : 0), true);
    view.setUint32(offset + 12, ep.proto.kind >>> 0, true);
    view.setFloat32(offset + 16, ep.bboxMin[0], true);
    view.setFloat32(offset + 20, ep.bboxMin[1], true);
    view.setFloat32(offset + 24, ep.bboxMin[2], true);
    view.setFloat32(offset + 28, ep.bboxMax[0], true);
    view.setFloat32(offset + 32, ep.bboxMax[1], true);
    view.setFloat32(offset + 36, ep.bboxMax[2], true);
    offset += 40;
    bytes.set(new Uint8Array(ep.qPos.buffer), offset);
    offset += ep.posBytes;
    bytes.set(new Uint8Array(ep.qNorm.buffer), offset);
    offset += ep.normBytes;
    bytes.set(ep.qCol, offset);
    offset += ep.colBytes;
    bytes.set(new Uint8Array(ep.idxArr.buffer), offset);
    offset += ep.idxBytes;
  }

  for (const pl of placements) {
    view.setUint32(offset + 0, pl.protoIdx >>> 0, true);
    view.setFloat32(offset + 4, pl.x, true);
    view.setFloat32(offset + 8, pl.y, true);
    view.setFloat32(offset + 12, pl.z, true);
    view.setFloat32(offset + 16, pl.rotY, true);
    view.setFloat32(offset + 20, pl.scale, true);
    bytes[offset + 24] = pl.tint[0];
    bytes[offset + 25] = pl.tint[1];
    bytes[offset + 26] = pl.tint[2];
    bytes[offset + 27] = 255;
    offset += 28;
  }
  return Buffer.from(buffer);
}

/**
 * Serialize terrain + prototypes + placements into compact GDR2 (default) or legacy GDR1 binary.
 */
export function serializeDioramaBinary(prototypes, placements, options = {}) {
  const version = options.version ?? GALLERY_DIORAMA_VERSION;
  const header = {
    clearingFlatRadiusM: options.clearingFlatRadiusM ?? CLEARING_FLAT_RADIUS_M,
    obstacleClearRadiusM: options.obstacleClearRadiusM ?? OBSTACLE_CLEAR_RADIUS_M,
    clearingFloorY: options.clearingFloorY ?? CLEARING_FLOOR_Y,
    outerRadiusM: options.outerRadiusM ?? OUTER_RADIUS_M,
    terraceStepM: options.terraceStepM ?? TERRACE_STEP_M,
  };
  if (version === GALLERY_DIORAMA_VERSION_V1) {
    const buf = serializeDioramaBinaryV1(prototypes, placements, header);
    return options.withStats ? { buffer: buf, protoMeta: [], maxPositionQuantErrorM: 0 } : buf;
  }
  if (version !== GALLERY_DIORAMA_VERSION) {
    throw new RangeError(`Unsupported serialize diorama version: ${version}`);
  }

  const encodedProtos = prototypes.map(encodePrototypeV2);
  const totalBytes = 40 + encodedProtos.reduce((s, p) => s + p.totalBytes, 0) + placements.length * 28;
  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  view.setUint32(0, GALLERY_DIORAMA_MAGIC, true);
  view.setUint32(4, GALLERY_DIORAMA_VERSION, true);
  view.setUint32(8, encodedProtos.length, true);
  view.setUint32(12, placements.length, true);
  view.setFloat32(16, header.clearingFlatRadiusM, true);
  view.setFloat32(20, header.obstacleClearRadiusM, true);
  view.setFloat32(24, header.clearingFloorY, true);
  view.setFloat32(28, header.outerRadiusM, true);
  view.setFloat32(32, header.terraceStepM, true);
  view.setUint32(36, 0, true);

  let offset = 40;
  let maxPositionQuantErrorM = 0;
  const protoMeta = [];

  for (const ep of encodedProtos) {
    view.setUint32(offset + 0, ep.vCount, true);
    view.setUint32(offset + 4, ep.iCount, true);
    view.setUint32(offset + 8, ep.flags >>> 0, true);
    view.setUint32(offset + 12, ep.proto.kind >>> 0, true);
    view.setFloat32(offset + 16, ep.bboxMin[0], true);
    view.setFloat32(offset + 20, ep.bboxMin[1], true);
    view.setFloat32(offset + 24, ep.bboxMin[2], true);
    view.setFloat32(offset + 28, ep.bboxMax[0], true);
    view.setFloat32(offset + 32, ep.bboxMax[1], true);
    view.setFloat32(offset + 36, ep.bboxMax[2], true);
    view.setFloat32(offset + 40, ep.proto.rootRadiusM || 0, true);
    view.setFloat32(offset + 44, ep.proto.canopyRadiusM || 0, true);
    view.setFloat32(offset + 48, ep.proto.contactY || 0, true);
    offset += 52;

    if (ep.steps) {
      bytes[offset + 0] = ep.steps[0];
      bytes[offset + 1] = ep.steps[1];
      bytes[offset + 2] = ep.steps[2];
      bytes[offset + 3] = 0;
      offset += 4;
    }
    bytes.set(ep.posPayload, offset);
    offset += ep.posBytes;
    bytes.set(ep.normPayload, offset);
    offset += ep.normBytes;
    bytes.set(ep.colPayload, offset);
    offset += ep.colBytes;
    if (ep.idxArr) {
      bytes.set(new Uint8Array(ep.idxArr.buffer), offset);
      offset += ep.idxBytes;
    }

    if (ep.maxPosErr > maxPositionQuantErrorM) maxPositionQuantErrorM = ep.maxPosErr;
    protoMeta.push({ rawBytes: ep.totalBytes, encoding: ep.encoding, maxPosErr: ep.maxPosErr });
  }

  for (const pl of placements) {
    view.setUint32(offset + 0, pl.protoIdx >>> 0, true);
    view.setFloat32(offset + 4, pl.x, true);
    view.setFloat32(offset + 8, pl.y, true);
    view.setFloat32(offset + 12, pl.z, true);
    view.setFloat32(offset + 16, pl.rotY, true);
    view.setFloat32(offset + 20, pl.scale, true);
    bytes[offset + 24] = pl.tint[0];
    bytes[offset + 25] = pl.tint[1];
    bytes[offset + 26] = pl.tint[2];
    bytes[offset + 27] = (pl.flags || 0) & 255;
    offset += 28;
  }

  const out = Buffer.from(buffer);
  return options.withStats ? { buffer: out, protoMeta, maxPositionQuantErrorM } : out;
}

function buildDefaultPlantPlanSpecs(idxById, prototypes) {
  const plants = [];
  const p = (id) => prototypes[idxById.get(id)];

  if (idxById.has('flora_white_oak')) {
    const proto = p('flora_white_oak');
    plants.push({
      id: 'grove_white_oak',
      protoIdx: idxById.get('flora_white_oak'),
      kind: 1,
      priority: 10,
      count: 6,
      minScale: 1.32,
      maxScale: 1.62,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.08,
      heightM: proto.heightM,
      isTall: true,
      canopyOverlapFactor: 0.85,
      minSpacingM: 6.2,
      minRadiusM: 22.0,
      maxRadiusM: 58.0,
      tints: [[252, 255, 244], [244, 252, 238]],
      anchors: [
        { angleRad: -2.55, radiusM: 25.5, jitterAngleRad: 0.08, jitterRadiusM: 1.4, scale: 1.48, tint: [252, 255, 242] },
        { angleRad: -1.52, radiusM: 29.0, jitterAngleRad: 0.08, jitterRadiusM: 1.4, scale: 1.54, tint: [250, 255, 240] },
        { angleRad: 2.68, radiusM: 26.8, jitterAngleRad: 0.08, jitterRadiusM: 1.4, scale: 1.50, tint: [255, 252, 240] },
        { angleRad: -2.02, radiusM: 46.5, jitterAngleRad: 0.08, jitterRadiusM: 1.6, scale: 1.62, tint: [242, 252, 238] },
        { angleRad: 1.98, radiusM: 45.5, jitterAngleRad: 0.08, jitterRadiusM: 1.6, scale: 1.58, tint: [246, 254, 240] },
        { angleRad: 0.15, radiusM: 52.0, jitterAngleRad: 0.08, jitterRadiusM: 1.6, scale: 1.52, tint: [246, 254, 240] },
      ],
    });
  }

  if (idxById.has('flora_cherry_blossom')) {
    const proto = p('flora_cherry_blossom');
    plants.push({
      id: 'grove_cherry_blossom',
      protoIdx: idxById.get('flora_cherry_blossom'),
      kind: 1,
      priority: 11,
      count: 4,
      minScale: 1.12,
      maxScale: 1.32,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.08,
      heightM: proto.heightM,
      isTall: true,
      canopyOverlapFactor: 0.85,
      minSpacingM: 6.4,
      minRadiusM: 22.5,
      maxRadiusM: 52.0,
      tints: [[255, 250, 252], [255, 244, 248]],
      anchors: [
        { angleRad: -2.18, radiusM: 23.8, jitterAngleRad: 0.06, jitterRadiusM: 1.2, scale: 1.22, tint: [255, 250, 252] },
        { angleRad: 1.88, radiusM: 26.5, jitterAngleRad: 0.06, jitterRadiusM: 1.2, scale: 1.18, tint: [255, 248, 250] },
        { angleRad: -1.12, radiusM: 25.5, jitterAngleRad: 0.06, jitterRadiusM: 1.2, scale: 1.15, tint: [255, 252, 252] },
        { angleRad: 2.95, radiusM: 48.0, jitterAngleRad: 0.08, jitterRadiusM: 1.6, scale: 1.30, tint: [250, 246, 250] },
      ],
    });
  }

  if (idxById.has('flora_crimson_maple')) {
    const proto = p('flora_crimson_maple');
    plants.push({
      id: 'grove_crimson_maple',
      protoIdx: idxById.get('flora_crimson_maple'),
      kind: 1,
      priority: 12,
      count: 4,
      minScale: 1.08,
      maxScale: 1.28,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.08,
      heightM: proto.heightM,
      isTall: true,
      canopyOverlapFactor: 0.85,
      minSpacingM: 6.4,
      minRadiusM: 24.0,
      maxRadiusM: 56.0,
      tints: [[255, 246, 236], [252, 240, 232]],
      anchors: [
        { angleRad: -2.92, radiusM: 28.0, jitterAngleRad: 0.06, jitterRadiusM: 1.4, scale: 1.18, tint: [255, 246, 236] },
        { angleRad: 2.28, radiusM: 31.0, jitterAngleRad: 0.06, jitterRadiusM: 1.4, scale: 1.22, tint: [255, 244, 234] },
        { angleRad: -0.78, radiusM: 32.0, jitterAngleRad: 0.06, jitterRadiusM: 1.4, scale: 1.14, tint: [252, 242, 234] },
        { angleRad: 0.92, radiusM: 51.0, jitterAngleRad: 0.08, jitterRadiusM: 1.6, scale: 1.26, tint: [250, 244, 238] },
      ],
    });
  }

  if (idxById.has('flora_red_apple')) {
    const proto = p('flora_red_apple');
    plants.push({
      id: 'grove_red_apple',
      protoIdx: idxById.get('flora_red_apple'),
      kind: 1,
      priority: 13,
      count: 4,
      minScale: 1.25,
      maxScale: 1.50,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.08,
      heightM: proto.heightM,
      isTall: true,
      canopyOverlapFactor: 0.85,
      minSpacingM: 5.8,
      minRadiusM: 22.0,
      maxRadiusM: 50.0,
      tints: [[255, 250, 240], [250, 254, 242]],
      anchors: [
        { angleRad: -1.82, radiusM: 23.0, jitterAngleRad: 0.06, jitterRadiusM: 1.2, scale: 1.38, tint: [255, 248, 238] },
        { angleRad: 1.54, radiusM: 28.5, jitterAngleRad: 0.06, jitterRadiusM: 1.2, scale: 1.34, tint: [255, 250, 240] },
        { angleRad: -0.45, radiusM: 28.5, jitterAngleRad: 0.06, jitterRadiusM: 1.2, scale: 1.30, tint: [255, 248, 236] },
        { angleRad: 1.38, radiusM: 44.0, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.46, tint: [250, 252, 240] },
      ],
    });
  }

  if (idxById.has('alpine_spruce')) {
    const proto = p('alpine_spruce');
    plants.push({
      id: 'ridge_alpine_spruce',
      protoIdx: idxById.get('alpine_spruce'),
      kind: 1,
      priority: 14,
      count: 6,
      minScale: 0.98,
      maxScale: 1.18,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.12,
      heightM: proto.heightM,
      isTall: true,
      canopyOverlapFactor: 0.85,
      minSpacingM: 6.2,
      minRadiusM: 34.0,
      maxRadiusM: 60.0,
      tints: [[238, 252, 244], [244, 254, 246]],
      anchors: [
        { angleRad: -2.42, radiusM: 36.5, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.06, tint: [240, 252, 244] },
        { angleRad: -3.05, radiusM: 38.5, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.08, tint: [242, 254, 244] },
        { angleRad: -2.72, radiusM: 48.0, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.16, tint: [236, 248, 242] },
        { angleRad: -1.25, radiusM: 45.0, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.12, tint: [238, 250, 244] },
        { angleRad: 2.45, radiusM: 47.0, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.14, tint: [236, 248, 242] },
        { angleRad: -0.58, radiusM: 50.0, jitterAngleRad: 0.08, jitterRadiusM: 1.5, scale: 1.15, tint: [238, 250, 244] },
      ],
    });
  }

  for (const [key, count, minS, maxS] of [
    ['boulder_large', 9, 0.9, 1.4],
    ['boulder_cluster', 9, 0.85, 1.35],
  ]) {
    if (!idxById.has(key)) continue;
    const proto = p(key);
    plants.push({
      id: `meadow_${key}`,
      protoIdx: idxById.get(key),
      kind: 3,
      priority: 20,
      count,
      minScale: minS,
      maxScale: maxS,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.16,
      heightM: proto.heightM,
      isTall: false,
      sightlineClearRadiusM: 24.5,
      minSpacingM: 3.6,
      minRadiusM: 19.6,
      maxRadiusM: 44.5,
      tints: [[242, 244, 238], [250, 252, 246], [236, 238, 232]],
    });
  }

  for (const [key, count, minS, maxS] of [
    ['flora_briar_rose', 10, 1.25, 1.75],
    ['flora_green_tea', 10, 1.0, 1.45],
  ]) {
    if (!idxById.has(key)) continue;
    const proto = p(key);
    plants.push({
      id: `edge_${key}`,
      protoIdx: idxById.get(key),
      kind: 2,
      priority: 30,
      count,
      minScale: minS,
      maxScale: maxS,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.06,
      heightM: proto.heightM,
      isTall: false,
      sightlineClearRadiusM: 25.0,
      minSpacingM: 2.8,
      minRadiusM: 18.8,
      maxRadiusM: 44.0,
      tints: [[255, 255, 250], [248, 254, 244]],
    });
  }

  for (const [key, count, minS, maxS] of [
    ['tuft_grass', 64, 0.85, 1.55],
    ['tuft_clover', 34, 0.85, 1.50],
    ['tuft_fern', 22, 0.85, 1.45],
    ['tuft_chrysanthemum', 24, 0.85, 1.45],
  ]) {
    if (!idxById.has(key)) continue;
    const proto = p(key);
    plants.push({
      id: `ground_${key}`,
      protoIdx: idxById.get(key),
      kind: 4,
      priority: 40,
      count,
      minScale: minS,
      maxScale: maxS,
      rootRadiusM: proto.rootRadiusM,
      canopyRadiusM: proto.canopyRadiusM,
      contactY: proto.contactY,
      sinkM: 0.0,
      heightM: proto.heightM,
      isTall: false,
      allowOverlap: true,
      minRadiusM: 16.4,
      maxRadiusM: 48.0,
      radiusExponent: 0.85,
      tints: [[242, 252, 232], [250, 252, 238], [234, 252, 224]],
    });
  }

  return plants;
}

function verifyBakedInvariants(prototypes, placements, clearingFlatRadiusM, obstacleClearRadiusM, clearingFloorY) {
  const terrain = prototypes[0];
  let maxClearingDeltaY = 0;
  let clearingVerts = 0;
  for (let i = 0; i < terrain.positions.length; i += 3) {
    const r = Math.hypot(terrain.positions[i], terrain.positions[i + 2]);
    if (r <= clearingFlatRadiusM + 1e-4) {
      clearingVerts += 1;
      const dy = Math.abs(terrain.positions[i + 1] - clearingFloorY);
      if (dy > maxClearingDeltaY) maxClearingDeltaY = dy;
    }
  }
  if (maxClearingDeltaY > 1e-4) {
    throw new Error(`Central clearing flatness violated: maxDeltaY=${maxClearingDeltaY}`);
  }

  let minObstacleVertexRadius = Infinity;
  let totalExpandedVertices = terrain.positions.length / 3;
  let totalExpandedTriangles = terrain.indices.length / 3;

  for (const pl of placements) {
    const proto = prototypes[pl.protoIdx];
    const cosY = Math.cos(pl.rotY);
    const sinY = Math.sin(pl.rotY);
    totalExpandedVertices += proto.positions.length / 3;
    totalExpandedTriangles += proto.indices.length / 3;

    for (let i = 0; i < proto.positions.length; i += 3) {
      const lx = proto.positions[i] * pl.scale;
      const lz = proto.positions[i + 2] * pl.scale;
      const wx = pl.x + lx * cosY + lz * sinY;
      const wz = pl.z - lx * sinY + lz * cosY;
      const wr = Math.hypot(wx, wz);
      if (wr < minObstacleVertexRadius) minObstacleVertexRadius = wr;
    }
  }

  if (placements.length > 0 && minObstacleVertexRadius < obstacleClearRadiusM) {
    throw new Error(
      `Obstacle intruded into central clearing: minVertexRadius=${minObstacleVertexRadius.toFixed(3)}m < ${obstacleClearRadiusM}m`
    );
  }

  return {
    clearingVerts,
    maxClearingDeltaY: roundTo(maxClearingDeltaY, 6),
    minObstacleVertexRadiusM: placements.length > 0 ? roundTo(minObstacleVertexRadius, 3) : null,
    expandedVertices: totalExpandedVertices,
    expandedTriangles: totalExpandedTriangles,
  };
}

function estimatePrototypeGpuBytes(proto) {
  return estimateChunkGeometryBytes({
    positions: proto.positions,
    normals: proto.normals,
    colors: proto.colorsSrgb,
    indices: proto.indices,
  });
}

/**
 * Synchronous, bit-for-bit deterministic offline gallery diorama baker.
 * Accepts optional preloaded `floraEntries` (from `loadFloraCatalogEntries`) or
 * loads manifest-verified flora descriptors synchronously on demand.
 */
export function bakeGalleryDiorama({
  writeFiles = true,
  seed = GALLERY_DIORAMA_SEED,
  floraSpecs = CURATED_FLORA_SPECS,
  floraEntries = null,
  floraLimits = FLORA_READ_LIMITS,
  includeProceduralExtras = true,
  plants = null,
  clearance = null,
  heightfield = null,
  terrainProto = null,
  budgets = DIORAMA_BUDGETS,
} = {}) {
  const { normalized: normalizedSpecs } = normalizeFloraSpecs(floraSpecs, floraLimits);

  const hf = heightfield || createDioramaHeightfield(seed);
  const terrain = terrainProto ? attachBounds(terrainProto) : buildTerrainPrototype(hf);
  const prototypes = [terrain];
  const idxById = new Map();

  let floraLoadInfo;
  if (floraEntries !== null && floraEntries !== undefined) {
    if (floraEntries.entries instanceof Map) {
      floraLoadInfo = floraEntries;
    } else {
      floraLoadInfo = normalizeInjectedFloraEntries(normalizedSpecs, floraEntries, floraLimits);
    }
  } else if (normalizedSpecs.length > 0) {
    floraLoadInfo = loadFloraCatalogEntriesSync(normalizedSpecs, { limits: floraLimits });
  } else {
    floraLoadInfo = {
      entries: new Map(),
      packsRead: 0,
      entriesRead: 0,
      packsList: [],
      maxPacks: floraLimits.maxPacks ?? FLORA_READ_LIMITS.maxPacks,
      maxEntries: floraLimits.maxEntries ?? FLORA_READ_LIMITS.maxEntries,
    };
  }

  const floraCache = new Map();
  for (let i = 0; i < normalizedSpecs.length; i += 1) {
    const spec = normalizedSpecs[i];
    const key = `${spec.packId}::${spec.entryId}`;
    const resolved = floraLoadInfo.entries.get(key);
    if (!resolved) {
      throw new Error(`Resolved flora entry missing for ${key}`);
    }
    const cached = extractFloraEntryPrototype(resolved, spec, floraCache);
    if (cached.prototypeIndex < 0) {
      cached.prototypeIndex = prototypes.length;
      prototypes.push(cached.proto);
    }
    idxById.set(spec.id, cached.prototypeIndex);
  }

  if (includeProceduralExtras) {
    const spruceGroup = buildProceduralTreeMesh3D('towering_alpine_spruce', 2209, {
      voxelSize: 0.42,
      scale: 0.68,
      successionRole: 'mature',
      useCache: false,
    });
    idxById.set('alpine_spruce', prototypes.length);
    prototypes.push(extractLinearGroupPrototype('towering_alpine_spruce', 1, spruceGroup, { liftFoliage: 1.24, yShift: 0 }));

    idxById.set('boulder_large', prototypes.length);
    prototypes.push(buildMossyBoulderPrototype('mossy_boulder_large', 8831, { sx: 12, sy: 7, sz: 10, voxelSize: 0.25 }));

    idxById.set('boulder_cluster', prototypes.length);
    prototypes.push(buildMossyBoulderPrototype('mossy_boulder_cluster', 9941, { sx: 9, sy: 5, sz: 8, voxelSize: 0.24 }));

    idxById.set('tuft_grass', prototypes.length);
    prototypes.push(buildFoliageTuftPrototype('meadow_grass_tuft', MeadowGrassTuftArchetype, 0x76ad49, 1.45));

    idxById.set('tuft_clover', prototypes.length);
    prototypes.push(buildFoliageTuftPrototype('three_leaf_clover', ThreeLeafCloverArchetype, 0x6ea64a, 1.5));

    idxById.set('tuft_fern', prototypes.length);
    prototypes.push(buildFoliageTuftPrototype('woodland_feathered_fern', WoodlandFeatheredFernArchetype, 0x619944, 1.45));

    idxById.set('tuft_chrysanthemum', prototypes.length);
    prototypes.push(buildFoliageTuftPrototype('wild_chrysanthemum', AutumnWildChrysanthemumArchetype, 0xe8c958, 1.45));
  }

  const effectiveClearance = clearance || {
    flatRadiusM: CLEARING_FLAT_RADIUS_M,
    obstacleRadiusM: OBSTACLE_CLEAR_RADIUS_M,
    marginM: 0.35,
    floorY: CLEARING_FLOOR_Y,
    outerRadiusM: OUTER_RADIUS_M,
    maxPlaceRadiusM: 70.0,
    sightlineYawRad: 0.56,
    sightlineHalfAngleRad: 0.78,
    sightlineClearRadiusM: 40.0,
  };

  const plantSpecs = Array.isArray(plants) ? plants : buildDefaultPlantPlanSpecs(idxById, prototypes);
  const plan = planMeadow(
    { seed, plants: plantSpecs, clearance: effectiveClearance },
    { sampleHeight: hf.sampleHeight, stepHeightM: 0, generatorVersion: GALLERY_DIORAMA_VERSION }
  );
  if (!plan.ok) {
    throw new Error(`planMeadow failed during bake: ${plan.reason}`);
  }

  const placements = plan.placements;
  const placementCountByProto = new Uint32Array(prototypes.length);
  for (let i = 0; i < placements.length; i += 1) {
    placementCountByProto[placements[i].protoIdx] += 1;
  }

  const verified = verifyBakedInvariants(
    prototypes,
    placements,
    plan.clearingFlatRadiusM,
    plan.obstacleClearRadiusM,
    plan.clearingFloorY
  );

  const encoded = serializeDioramaBinary(prototypes, placements, {
    version: GALLERY_DIORAMA_VERSION,
    clearingFlatRadiusM: plan.clearingFlatRadiusM,
    obstacleClearRadiusM: plan.obstacleClearRadiusM,
    clearingFloorY: plan.clearingFloorY,
    outerRadiusM: plan.outerRadiusM,
    terraceStepM: TERRACE_STEP_M,
    withStats: true,
  });
  const binary = encoded.buffer;
  const gzipped = zlib.gzipSync(binary, { level: 9 });
  const sha256 = crypto.createHash('sha256').update(binary).digest('hex');

  const maxRawBytes = budgets.maxRawBytes ?? DIORAMA_BUDGETS.maxRawBytes;
  const maxGzipBytes = budgets.maxGzipBytes ?? DIORAMA_BUDGETS.maxGzipBytes;
  const runtimeDrawCalls = placements.length > 0 ? 2 : 1;

  if (binary.byteLength > maxRawBytes) {
    throw new RangeError(`Baked diorama raw bytes ${binary.byteLength} exceed budget ${maxRawBytes}`);
  }
  if (gzipped.byteLength > maxGzipBytes) {
    throw new RangeError(`Baked diorama gzip bytes ${gzipped.byteLength} exceed budget ${maxGzipBytes}`);
  }
  if (runtimeDrawCalls > (budgets.maxDrawCalls ?? DIORAMA_BUDGETS.maxDrawCalls)) {
    throw new RangeError(`Baked diorama draw calls ${runtimeDrawCalls} exceed budget`);
  }

  let prototypeGpuBytes = 0;
  for (let i = 0; i < prototypes.length; i += 1) {
    prototypeGpuBytes += estimatePrototypeGpuBytes(prototypes[i]);
  }
  const terrainVerts = terrain.positions.length / 3;
  const propVerts = verified.expandedVertices - terrainVerts;
  const expandedIndexBytes =
    (terrain.indices.length * (terrainVerts > 65535 ? 4 : 2)) +
    ((verified.expandedTriangles * 3 - terrain.indices.length) * (propVerts > 65535 ? 4 : 2));
  const expandedGpuBytes = verified.expandedVertices * 36 + expandedIndexBytes;

  const floraSources = Array.from(floraCache.values())
    .sort((a, b) => a.prototypeIndex - b.prototypeIndex)
    .map((entry) => {
      const m = entry.proto.sourceMeta;
      const pIdx = entry.prototypeIndex;
      const count = placementCountByProto[pIdx];
      return {
        packId: m.packId,
        packVersion: m.packVersion,
        modulePath: m.modulePath,
        entryId: m.entryId,
        craftTier: m.craftTier,
        lodStep: m.lodStep,
        prototypeIndex: pIdx,
        sourceVertices: m.sourceVertices,
        bakedVertices: entry.proto.positions.length / 3,
        bakedTriangles: entry.proto.indices.length / 3,
        rawPrototypeBytes: encoded.protoMeta[pIdx].rawBytes,
        buildCount: entry.buildCount,
        reuseCount: entry.reuseCount,
        placementCount: count,
        reused: entry.reuseCount > 0 || count > 1,
        rootRadiusM: entry.proto.rootRadiusM,
        canopyRadiusM: entry.proto.canopyRadiusM,
        contactY: entry.proto.contactY,
        heightM: entry.proto.heightM,
      };
    });

  const floraPlacements = floraSources.reduce((sum, f) => sum + f.placementCount, 0);

  const manifest = {
    schemaVersion: GALLERY_DIORAMA_VERSION,
    format: 'GDR2',
    binaryFile: 'gallery-diorama.bin',
    seed,
    sha256,
    clearingFlatRadiusM: plan.clearingFlatRadiusM,
    obstacleClearRadiusM: plan.obstacleClearRadiusM,
    clearingFloorY: plan.clearingFloorY,
    outerRadiusM: plan.outerRadiusM,
    terraceStepM: TERRACE_STEP_M,
    runtimeDrawCalls,
    rawBytes: binary.byteLength,
    gzipBytes: gzipped.byteLength,
    maxRawBytes,
    maxGzipBytes,
    prototypeCount: prototypes.length,
    placementCount: placements.length,
    expandedVertices: verified.expandedVertices,
    expandedTriangles: verified.expandedTriangles,
    expandedGpuBytes,
    minObstacleVertexRadiusM: verified.minObstacleVertexRadiusM,
    maxClearingDeltaY: verified.maxClearingDeltaY,
    worldgenModulesReused: [
      'scripts/showcase/meadow-layout.mjs',
      'src/world/generation/WorldRngStreams.js',
      'src/world/terrain/SettlementGradingSolver.js',
      'src/world/terrain/GroundMaterialBlender.js',
      'src/core/asset_runtime/PackSources.js',
      'src/core/geometry/VisualBuffers.js',
      'src/workers/StreamingPolicy.js',
      'src/world/ProceduralBotanicalTrees3D.js',
      'src/world/InstancedMicroFoliage3D.js',
      'src/core/VoxelCraftKernel.js',
    ],
    floraLimits: {
      maxPacks: floraLoadInfo.maxPacks,
      maxEntries: floraLoadInfo.maxEntries,
      packsRead: floraLoadInfo.packsRead,
      entriesRead: floraLoadInfo.entriesRead,
      packsList: floraLoadInfo.packsList,
    },
    floraSources,
    costSummary: {
      rawBytes: binary.byteLength,
      gzipBytes: gzipped.byteLength,
      maxRawBytes,
      maxGzipBytes,
      rawBudgetRatio: roundTo(binary.byteLength / maxRawBytes, 4),
      gzipBudgetRatio: roundTo(gzipped.byteLength / maxGzipBytes, 4),
      drawCalls: runtimeDrawCalls,
      maxDrawCalls: DIORAMA_BUDGETS.maxDrawCalls,
      prototypeGpuBytes,
      expandedGpuBytes,
      lowTierMaxGpuBytes: STREAMING_TIER_LIMITS.low.maxGpuBytes,
      standardTierMaxGpuBytes: STREAMING_TIER_LIMITS.standard.maxGpuBytes,
      totalPrototypes: prototypes.length,
      uniqueFloraEntries: floraSources.length,
      totalPlacements: placements.length,
      floraPlacements,
      terrainVertices: terrainVerts,
      terrainTriangles: terrain.indices.length / 3,
      maxPositionQuantErrorM: roundTo(encoded.maxPositionQuantErrorM, 6),
    },
    layoutRejections: { ...plan.stats.rejections },
    prototypes: prototypes.map((proto, idx) => ({
      index: idx,
      name: proto.name,
      kind: proto.kind,
      sourceKind: proto.sourceKind || 'custom',
      ...(proto.sourceMeta ? { packId: proto.sourceMeta.packId, entryId: proto.sourceMeta.entryId, craftTier: proto.sourceMeta.craftTier } : {}),
      vertices: proto.positions.length / 3,
      triangles: proto.indices.length / 3,
      rootRadiusM: proto.rootRadiusM || 0,
      canopyRadiusM: proto.canopyRadiusM || 0,
      contactY: proto.contactY || 0,
      rawBytes: encoded.protoMeta[idx].rawBytes,
      gpuBytes: estimatePrototypeGpuBytes(proto),
      placementCount: placementCountByProto[idx],
      encoding: encoded.protoMeta[idx].encoding,
    })),
  };

  if (writeFiles) {
    fs.mkdirSync(path.dirname(OUTPUT_BIN_PATH), { recursive: true });
    fs.writeFileSync(OUTPUT_BIN_PATH, binary);
    fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  }

  return { binary, manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const loadedFlora = await loadFloraCatalogEntries(CURATED_FLORA_SPECS, { limits: FLORA_READ_LIMITS });
  const { manifest } = bakeGalleryDiorama({ writeFiles: true, floraEntries: loadedFlora });
  console.log(
    `[bake-gallery-diorama] Baked ${manifest.binaryFile} (${manifest.format}): ` +
      `${(manifest.rawBytes / 1024).toFixed(1)} KiB raw / ${(manifest.gzipBytes / 1024).toFixed(1)} KiB gzip | ` +
      `${manifest.prototypeCount} prototypes (${manifest.floraSources.length} flora), ${manifest.placementCount} placements | ` +
      `expanded ${manifest.expandedVertices.toLocaleString()} verts, ${manifest.expandedTriangles.toLocaleString()} tris | ` +
      `minObstacleR=${manifest.minObstacleVertexRadiusM}m | sha256=${manifest.sha256.slice(0, 12)}`
  );
}
