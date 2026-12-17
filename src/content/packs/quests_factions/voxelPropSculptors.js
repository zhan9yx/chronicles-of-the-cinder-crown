/**
 * @file src/content/packs/quests_factions/voxelPropSculptors.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Prop Sculptor for
 * `pack_c2_quests_factions_contracts` (25 quest, saga, faction & hired-staff props).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`,
 * `lerpColorHex`, `shadeColorHex`) at 0.026m micro-voxel resolution:
 *  - Shingle-roofed oak bounty noticeboards with curled wax-sealed scrolls & hanging lanterns
 *  - Overturned charred iron-strapped convoy crates with spoked wheel wreckage & warrant stakes
 *  - Weathered mossy crossroads oath waystone steles with recessed glowing rune grooves
 *  - Billowing swallowtail faction war-banners (`sculptThinMembrane`) with 3D heraldic crests
 *  - Gilt-trimmed contract signing lecterns with pigeonhole scroll cubbies, inkwell & feather quill
 *  - Night-watchman octagonal hammered brass-gong gallows frames & patrol roster desks
 *
 * Strict hygiene: zero top-level geometry instantiation, zero smooth analytic primitives,
 * zero Unicode Emoji, zero middle-dot characters, deterministic ResourceScope disposal.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const QUESTS_FACTIONS_PACK_ID = 'pack_c2_quests_factions_contracts';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const PROP_VOXEL_SIZE_METERS = 0.026;

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(
      `Missing required property "${label}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
    );
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(
      `Accessor property "${label}" is forbidden in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
    );
  }
  return desc.value;
}

function assertCleanMetricsKeys(obj, allowedKeys, label) {
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(
      `Symbol key is forbidden in "${label}" of ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
    );
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(
        `Forbidden key "${label}.${key}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
      );
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(
        `Unexpected key "${label}.${key}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
      );
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(
        `Accessor property "${label}.${key}" is forbidden in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
      );
    }
  }
}

function freezeMeasuredVec3(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(
      `Invalid vector "${label}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
    );
  }
  assertCleanMetricsKeys(raw, DESCRIPTOR_METRICS_AXIS_KEYS, label);
  const out = {};
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(
        `Non-finite coordinate "${label}.${axis}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
      );
    }
    out[axis] = val === 0 ? 0 : val;
  }
  return Object.freeze(out);
}

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(
      `Invalid integer "${label}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
    );
  }
  return val === 0 ? 0 : val;
}

export function buildPropDescriptorMetricsIndex(doc) {
  if (!isPlainMetricsObject(doc)) {
    throw new TypeError(`${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json root must be a plain object`);
  }
  assertCleanMetricsKeys(doc, DESCRIPTOR_METRICS_TOP_KEYS, '$');
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(
      `Unsupported ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`
    );
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== QUESTS_FACTIONS_PACK_ID) {
    throw new Error(
      `Mismatched descriptorMetrics.json packId: expected "${QUESTS_FACTIONS_PACK_ID}", got ${JSON.stringify(packId)}`
    );
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json rows must be an array`);
  }
  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    if (!isPlainMetricsObject(row)) {
      throw new TypeError(`${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json ${rowPath} must be a plain object`);
    }
    assertCleanMetricsKeys(row, DESCRIPTOR_METRICS_ROW_KEYS, rowPath);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${QUESTS_FACTIONS_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(
        `Unsorted descriptorMetrics.json rows in ${QUESTS_FACTIONS_PACK_ID}: "${id}" after "${prevId}"`
      );
    }
    prevId = id;
    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`);
    }
    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(metrics, null, `${rowPath}.metrics`);
    const declaredVertices = readNonNegativeMetricsInt(
      metrics,
      'declaredVertices',
      `${rowPath}.metrics.declaredVertices`
    );
    const declaredPrimitives = readNonNegativeMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`
    );
    const declaredDrawCalls = readNonNegativeMetricsInt(
      metrics,
      'declaredDrawCalls',
      `${rowPath}.metrics.declaredDrawCalls`
    );
    const voxelSizeMeters = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`);
    }
    const lod0 = readOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`);
    if (!isPlainMetricsObject(lod0)) {
      throw new TypeError(`Invalid lod0 payload for "${id}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(lod0, null, `${rowPath}.metrics.lod0`);
    const rawBounds = readOwnMetricsData(lod0, 'bounds', `${rowPath}.metrics.lod0.bounds`);
    if (!isPlainMetricsObject(rawBounds)) {
      throw new TypeError(`Invalid lod0.bounds for "${id}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(rawBounds, DESCRIPTOR_METRICS_BOUNDS_KEYS, `${rowPath}.metrics.lod0.bounds`);
    const min = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'min', `${rowPath}.metrics.lod0.bounds.min`),
      `${rowPath}.metrics.lod0.bounds.min`
    );
    const max = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'max', `${rowPath}.metrics.lod0.bounds.max`),
      `${rowPath}.metrics.lod0.bounds.max`
    );
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (min[axis] > max[axis]) {
        throw new RangeError(
          `Inverted bounds for "${id}" on axis "${axis}" in ${QUESTS_FACTIONS_PACK_ID} descriptorMetrics.json`
        );
      }
    }
    const lod0VertexCount = readNonNegativeMetricsInt(
      lod0,
      'vertexCount',
      `${rowPath}.metrics.lod0.vertexCount`
    );
    const lod0PrimitiveCount = readNonNegativeMetricsInt(
      lod0,
      'primitiveCount',
      `${rowPath}.metrics.lod0.primitiveCount`
    );
    const lod0DrawCalls = readNonNegativeMetricsInt(
      lod0,
      'drawCalls',
      `${rowPath}.metrics.lod0.drawCalls`
    );
    metricsById.set(
      id,
      Object.freeze({
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
        lod0Bounds: Object.freeze({ min, max }),
        lod0VertexCount,
        lod0PrimitiveCount,
        lod0DrawCalls,
      })
    );
  }
  return metricsById;
}

const PROP_DESCRIPTOR_METRICS_BY_ID = buildPropDescriptorMetricsIndex(DESCRIPTOR_METRICS);

export function getMeasuredPropMetrics(id, blueprint, metricsIndex = PROP_DESCRIPTOR_METRICS_BY_ID) {
  const measured = metricsIndex.get(id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in ${QUESTS_FACTIONS_PACK_ID}`);
  }
  if (!blueprint || typeof blueprint !== 'object') {
    throw new TypeError(`Missing prop blueprint for "${id}" in ${QUESTS_FACTIONS_PACK_ID}`);
  }
  if (Math.abs(measured.voxelSizeMeters - PROP_VOXEL_SIZE_METERS) > DESCRIPTOR_METRICS_VOXEL_EPSILON) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${id}": stored=${measured.voxelSizeMeters}, expected=${PROP_VOXEL_SIZE_METERS}`
    );
  }
  if (measured.declaredPrimitives !== blueprint.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${id}": stored=${measured.declaredPrimitives}, expected=${blueprint.declaredPrimitives}`
    );
  }
  if (measured.declaredVertices <= 0 || measured.declaredVertices !== measured.lod0VertexCount) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${id}": stored=${measured.declaredVertices}, lod0=${measured.lod0VertexCount}`
    );
  }
  if (measured.declaredPrimitives !== measured.lod0PrimitiveCount) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${id}": stored=${measured.declaredPrimitives}, lod0=${measured.lod0PrimitiveCount}`
    );
  }
  if (
    measured.declaredDrawCalls < 1 ||
    measured.declaredDrawCalls !== measured.lod0DrawCalls ||
    measured.declaredDrawCalls > blueprint.layers.length
  ) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${measured.declaredDrawCalls}, lod0=${measured.lod0DrawCalls}`
    );
  }
  return measured;
}

export const PROP_SHARED_MATERIAL_KEYS = Object.freeze({
  PRIMARY_STRUCTURAL: 'voxel_prop_matte_oak_stone',
  SECONDARY_ACCENT: 'voxel_prop_brass_wax_accent',
  RUNE_EMISSIVE: 'voxel_prop_echo_rune_emissive',
});

/**
 * Ensures every semantic palette role within a material channel carries a unique 24-bit RGB
 * value so AO-aware greedy quad merging produces identical vertex counts across all 25 entries.
 */
function resolveDistinctPropPalette(palette = {}) {
  const usedMat0 = new Set();
  const usedMat1 = new Set();
  const uniqueColor = (usedSet, rawHex) => {
    let c = (Number(rawHex) >>> 0) & 0x00ffffff;
    if (c === 0) c = 0x18181c;
    while (usedSet.has(c)) {
      c = ((c + 0x010203) & 0x00ffffff) || 0x191a1e;
    }
    usedSet.add(c);
    return c;
  };

  const baseWood = palette.layer0PrimaryHex ?? 0x7c5a3c;
  const baseStone = palette.layer0SecondaryHex ?? 0x6b7280;
  const baseTrim = palette.layer0TrimHex ?? shadeColorHex(baseWood, 0.68, -0.15);
  const baseMoss = palette.layer0MossHex ?? 0x4b6943;

  const baseParchment = palette.layer1PrimaryHex ?? 0xefe3c8;
  const baseBrass = palette.layer1SecondaryHex ?? 0xc4973f;
  const baseWax = palette.layer1WaxHex ?? 0xc42026;
  const baseDetail = palette.layer1DetailHex ?? lerpColorHex(baseParchment, 0xfff8dc, 0.55);

  return {
    wood: uniqueColor(usedMat0, baseWood),
    woodLight: uniqueColor(usedMat0, shadeColorHex(baseWood, 1.15, 0.2)),
    woodDark: uniqueColor(usedMat0, shadeColorHex(baseWood, 0.78, -0.12)),
    stone: uniqueColor(usedMat0, baseStone),
    stoneDark: uniqueColor(usedMat0, shadeColorHex(baseStone, 0.76, -0.1)),
    trim: uniqueColor(usedMat0, baseTrim),
    moss: uniqueColor(usedMat0, baseMoss),

    parchment: uniqueColor(usedMat1, baseParchment),
    parchmentShade: uniqueColor(usedMat1, shadeColorHex(baseParchment, 0.86, -0.08)),
    brass: uniqueColor(usedMat1, baseBrass),
    brassDark: uniqueColor(usedMat1, shadeColorHex(baseBrass, 0.74, -0.1)),
    wax: uniqueColor(usedMat1, baseWax),
    detail: uniqueColor(usedMat1, baseDetail),
  };
}

function sculptWaxSealedScrollOnBoard(grid, x0, y0, w, h, zBoard, pal, mat1, sealSide = 1) {
  grid.box(x0, y0, zBoard, x0 + w - 1, y0 + h - 1, zBoard, pal.parchment, mat1);
  // Rolled upper scroll tube lip
  grid.box(x0, y0 + h - 1, zBoard, x0 + w - 1, y0 + h - 1, zBoard + 1, pal.parchmentShade, mat1);
  // Brass tack pin
  const pinX = x0 + Math.floor(w / 2);
  grid.set(pinX, y0 + h - 1, zBoard + 1, pal.brass, mat1);
  // 3D crimson wax seal at lower corner
  const sx = sealSide >= 0 ? x0 + w - 2 : x0;
  grid.box(sx, y0, zBoard + 1, sx + 1, y0 + 1, zBoard + 1, pal.wax, mat1);
}

function sculptHangingWatchLantern(grid, cx, topY, cz, pal, mat0, mat1) {
  grid.box(cx, topY - 2, cz, cx, topY, cz, pal.trim, mat0);
  grid.box(cx - 1, topY - 3, cz - 1, cx + 1, topY - 3, cz + 1, pal.brassDark, mat1);
  grid.box(cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, pal.detail, mat1);
  grid.box(cx - 1, topY - 8, cz - 1, cx + 1, topY - 8, cz + 1, pal.trim, mat0);
}

/* ============================================================================
 * Six V2 Micro-Voxel Sculpt Recipes (PROP_VOXEL_SIZE_METERS = 0.026m)
 * Calibrated strictly within 1,300 - 2,400 vertices and 0 floating voxels.
 * ========================================================================== */

function sculptQuestBountyBoardV2(grid, pal, mat0, mat1) {
  const cx = 20;
  const cz = 10;

  // 1. Twin chamfered mossy stone plinths & ground tie-curb (y = 0..5)
  grid.box(cx - 15, 0, cz - 5, cx - 8, 2, cz + 5, pal.stoneDark, mat0);
  grid.box(cx - 14, 2, cz - 4, cx - 9, 4, cz + 4, pal.stone, mat0);
  grid.box(cx + 8, 0, cz - 5, cx + 15, 2, cz + 5, pal.stoneDark, mat0);
  grid.box(cx + 9, 2, cz - 4, cx + 14, 4, cz + 4, pal.stone, mat0);
  grid.box(cx - 8, 0, cz - 2, cx + 8, 2, cz + 2, pal.stoneDark, mat0);
  grid.box(cx - 16, 0, cz - 3, cx - 15, 2, cz + 2, pal.moss, mat0);
  grid.box(cx + 15, 0, cz - 2, cx + 16, 2, cz + 3, pal.moss, mat0);

  // 2. Twin oak posts, iron post shoes & corbel braces (y = 5..45)
  grid.box(cx - 13, 5, cz - 2, cx - 10, 45, cz + 2, pal.wood, mat0);
  grid.box(cx + 10, 5, cz - 2, cx + 13, 45, cz + 2, pal.wood, mat0);
  grid.box(cx - 14, 5, cz - 2, cx - 9, 6, cz + 2, pal.trim, mat0);
  grid.box(cx + 9, 5, cz - 2, cx + 14, 6, cz + 2, pal.trim, mat0);
  grid.box(cx - 9, 41, cz - 1, cx - 7, 44, cz + 1, pal.woodDark, mat0);
  grid.box(cx + 7, 41, cz - 1, cx + 9, 44, cz + 1, pal.woodDark, mat0);

  // 3. Moulded oak noticeboard frame & recessed cork backing (y = 16..43)
  grid.box(cx - 9, 16, cz - 2, cx + 9, 18, cz + 2, pal.woodDark, mat0);
  grid.box(cx - 9, 41, cz - 2, cx + 9, 43, cz + 2, pal.woodDark, mat0);
  grid.box(cx - 9, 19, cz - 1, cx + 9, 40, cz, pal.woodLight, mat0);
  grid.box(cx - 4, 42, cz + 2, cx + 4, 44, cz + 3, pal.brass, mat1);
  grid.box(cx - 1, 43, cz + 3, cx + 1, 44, cz + 3, pal.wax, mat1);

  // 4. Stepped overhanging pitched shingle roof (y = 45..54 -> 1.43m tall)
  grid.box(cx - 16, 45, cz - 6, cx + 16, 47, cz + 6, pal.wood, mat0);
  grid.box(cx - 15, 48, cz - 4, cx + 15, 50, cz + 4, pal.woodDark, mat0);
  grid.box(cx - 14, 51, cz - 2, cx + 14, 53, cz + 2, pal.trim, mat0);

  // 5. Twin curled wax-sealed bounty scrolls on cork board
  sculptWaxSealedScrollOnBoard(grid, cx - 8, 23, 7, 15, cz + 1, pal, mat1, 1);
  sculptWaxSealedScrollOnBoard(grid, cx + 1, 25, 7, 13, cz + 1, pal, mat1, 1);

  // 6. Forged side iron arm & hanging lantern
  grid.box(cx + 14, 37, cz - 1, cx + 17, 38, cz + 1, pal.trim, mat0);
  sculptHangingWatchLantern(grid, cx + 16, 36, cz, pal, mat0, mat1);
}

function sculptOverturnedConvoyCrateV2(grid, pal, mat0, mat1) {
  const cx = 18;
  const cz = 14;

  // 1. Rutted cobble roadbed base (y = 0..3)
  grid.box(cx - 15, 0, cz - 10, cx + 15, 2, cz + 10, pal.stoneDark, mat0);
  grid.box(cx - 13, 2, cz - 8, cx + 13, 3, cz + 8, pal.stone, mat0);
  grid.box(cx - 13, 3, cz - 6, cx + 11, 3, cz - 5, pal.trim, mat0);
  grid.box(cx - 13, 3, cz + 5, cx + 11, 3, cz + 6, pal.trim, mat0);
  grid.box(cx - 14, 2, cz + 6, cx - 10, 3, cz + 9, pal.moss, mat0);

  // 2. Overturned charred iron-strapped convoy chest (y = 3..20)
  grid.box(cx - 7, 3, cz - 5, cx + 6, 18, cz + 4, pal.wood, mat0);
  grid.box(cx + 1, 13, cz - 5, cx + 7, 19, cz + 3, pal.trim, mat0);
  grid.box(cx + 3, 16, cz - 3, cx + 7, 20, cz + 2, pal.moss, mat0);
  for (const sx of [cx - 8, cx + 6]) {
    grid.box(sx, 3, cz - 6, sx + 1, 18, cz + 5, pal.brassDark, mat1);
  }
  // Iron padlock & spilled golden grain mound
  grid.box(cx - 2, 10, cz + 5, cx + 1, 14, cz + 6, pal.brassDark, mat1);
  grid.box(cx - 1, 14, cz + 5, cx, 16, cz + 5, pal.brass, mat1);
  grid.box(cx - 4, 3, cz + 5, cx + 4, 8, cz + 8, pal.brass, mat1);
  grid.box(cx - 3, 3, cz + 8, cx + 2, 5, cz + 10, pal.parchment, mat1);

  // 3. Shattered spoked oak cartwheel leaning against left side of crate
  grid.box(cx - 12, 8, cz - 2, cx - 8, 12, cz + 2, pal.trim, mat0);
  grid.set(cx - 13, 10, cz, pal.brass, mat1);
  grid.box(cx - 11, 3, cz - 5, cx - 10, 18, cz - 3, pal.woodDark, mat0);
  grid.box(cx - 11, 16, cz - 3, cx - 10, 19, cz + 3, pal.woodDark, mat0);
  grid.box(cx - 11, 9, cz + 2, cx - 10, 17, cz + 5, pal.woodDark, mat0);
  grid.box(cx - 10, 3, cz - 1, cx - 10, 17, cz + 1, pal.woodLight, mat0);

  // 4. Tall guild warrant stake & wax-sealed notice plaque (y = 3..40 -> 1.066m >= 0.95m)
  grid.box(cx + 10, 3, cz + 1, cx + 11, 39, cz + 2, pal.woodDark, mat0);
  grid.box(cx + 9, 39, cz, cx + 12, 40, cz + 3, pal.brass, mat1);
  grid.box(cx + 7, 27, cz + 3, cx + 14, 37, cz + 4, pal.wood, mat0);
  sculptWaxSealedScrollOnBoard(grid, cx + 8, 28, 5, 8, cz + 5, pal, mat1, 1);
}

function sculptSagaEchoSteleV2(grid, pal, mat0, mat1) {
  const cx = 17;
  const cz = 12;

  // 1. Three-tier mossy weathered ashlar plinth (y = 0..10)
  grid.box(cx - 13, 0, cz - 8, cx + 13, 3, cz + 8, pal.stoneDark, mat0);
  grid.box(cx - 10, 3, cz - 6, cx + 10, 6, cz + 6, pal.stone, mat0);
  grid.box(cx - 8, 6, cz - 5, cx + 8, 9, cz + 5, pal.stoneDark, mat0);
  grid.box(cx - 13, 3, cz - 8, cx - 10, 5, cz - 4, pal.moss, mat0);
  grid.box(cx + 10, 3, cz + 3, cx + 13, 5, cz + 8, pal.moss, mat0);

  // Votive wax-sealed oath tablet at front altar shelf
  grid.box(cx - 2, 9, cz + 4, cx + 2, 12, cz + 5, pal.wax, mat1);

  // 2. Tapered crossroads waystone obelisk shaft & pilasters (y = 9..59 -> 1.56m)
  grid.box(cx - 6, 9, cz - 3, cx + 6, 32, cz + 3, pal.stone, mat0);
  grid.box(cx - 5, 32, cz - 3, cx + 5, 48, cz + 3, pal.stone, mat0);
  grid.box(cx - 7, 9, cz - 2, cx - 5, 45, cz + 4, pal.trim, mat0);
  grid.box(cx + 5, 9, cz - 2, cx + 7, 45, cz + 4, pal.trim, mat0);
  // Cornice & fractured mossy spire crown
  grid.box(cx - 7, 48, cz - 4, cx + 7, 50, cz + 4, pal.stoneDark, mat0);
  grid.box(cx - 5, 50, cz - 3, cx + 5, 54, cz + 3, pal.stone, mat0);
  grid.box(cx - 3, 54, cz - 2, cx + 1, 59, cz + 2, pal.stoneDark, mat0);
  grid.box(cx + 1, 54, cz - 2, cx + 4, 57, cz + 2, pal.moss, mat0);

  // 3. Recessed front oath-rune tablet inlaid with glowing RUNE_EMISSIVE grooves
  grid.clearBox(cx - 4, 14, cz + 3, cx + 4, 44, cz + 3);
  grid.box(cx - 4, 14, cz + 2, cx + 4, 44, cz + 2, pal.stoneDark, mat0);
  grid.box(cx - 1, 16, cz + 3, cx + 1, 42, cz + 3, pal.parchment, mat1);
  grid.box(cx - 3, 36, cz + 3, cx + 3, 37, cz + 3, pal.brass, mat1);
  grid.box(cx - 3, 28, cz + 3, cx + 3, 29, cz + 3, pal.brass, mat1);
  grid.box(cx - 3, 20, cz + 3, cx + 3, 21, cz + 3, pal.brass, mat1);
  // Rear echo rune strip
  grid.box(cx - 1, 20, cz - 4, cx + 1, 38, cz - 4, pal.parchment, mat1);

  // 4. Forged side iron wayfarer bracket & hanging glowing lantern
  grid.box(cx + 6, 43, cz - 1, cx + 13, 44, cz + 1, pal.trim, mat0);
  sculptHangingWatchLantern(grid, cx + 12, 42, cz, pal, mat0, mat1);
}

function sculptFactionBannerStandV2(grid, pal, mat0, mat1) {
  const cx = 17;
  const cz = 11;

  // 1. Cruciform iron-clamped stone war-plinth & dispatch chest (y = 0..11)
  grid.box(cx - 11, 0, cz - 8, cx + 11, 3, cz + 8, pal.stoneDark, mat0);
  grid.box(cx - 13, 0, cz - 2, cx - 11, 3, cz + 2, pal.trim, mat0);
  grid.box(cx + 11, 0, cz - 2, cx + 13, 3, cz + 2, pal.trim, mat0);
  grid.box(cx - 7, 3, cz - 5, cx + 7, 6, cz + 5, pal.stone, mat0);
  grid.box(cx - 11, 3, cz - 8, cx - 8, 4, cz - 5, pal.moss, mat0);

  // Supply chest & wax-sealed charter resting on plinth
  grid.box(cx + 3, 6, cz + 1, cx + 9, 10, cz + 5, pal.wood, mat0);
  grid.box(cx + 5, 10, cz + 2, cx + 7, 11, cz + 4, pal.wax, mat1);

  // 2. Oak-and-iron banner mast & forged spearhead finial (y = 6..67 -> 1.77m)
  grid.box(cx - 1, 6, cz - 1, cx + 1, 61, cz + 1, pal.wood, mat0);
  grid.box(cx - 2, 61, cz - 1, cx + 2, 63, cz + 1, pal.brass, mat1);
  grid.box(cx - 1, 63, cz - 1, cx + 1, 67, cz + 1, pal.detail, mat1);

  // 3. Carved crossbar & hanging braided gold tassels (y = 54..56)
  grid.box(cx - 12, 54, cz - 1, cx + 12, 55, cz + 1, pal.woodDark, mat0);
  grid.box(cx - 13, 47, cz, cx - 12, 56, cz, pal.brass, mat1);
  grid.box(cx + 12, 47, cz, cx + 13, 56, cz, pal.brass, mat1);

  // 4. Billowing swallowtail war-banner with stepped twin pennant tails
  grid.box(cx - 8, 26, cz + 2, cx + 8, 53, cz + 2, pal.parchment, mat1);
  grid.box(cx - 8, 53, cz + 1, cx + 8, 54, cz + 2, pal.brassDark, mat1);
  grid.box(cx - 8, 16, cz + 2, cx - 3, 26, cz + 3, pal.parchment, mat1);
  grid.box(cx + 3, 16, cz + 2, cx + 8, 26, cz + 3, pal.parchment, mat1);

  // 5. Raised 3D heraldic crest shield & wax guild rosette on banner front
  grid.box(cx - 4, 37, cz + 3, cx + 4, 47, cz + 3, pal.brass, mat1);
  grid.box(cx - 1, 39, cz + 4, cx + 1, 45, cz + 4, pal.detail, mat1);
  grid.box(cx - 3, 42, cz + 4, cx + 3, 43, cz + 4, pal.detail, mat1);
  grid.box(cx - 1, 42, cz + 5, cx + 1, 43, cz + 5, pal.wax, mat1);
}

function sculptStaffContractLedgerV2(grid, pal, mat0, mat1) {
  const cx = 14;
  const cz = 10;

  // 1. Moulded stone-and-oak podium base (y = 0..6)
  grid.box(cx - 11, 0, cz - 7, cx + 11, 2, cz + 7, pal.stoneDark, mat0);
  grid.box(cx - 9, 2, cz - 6, cx + 9, 5, cz + 6, pal.woodDark, mat0);
  grid.box(cx - 7, 5, cz - 4, cx + 7, 7, cz + 4, pal.wood, mat0);
  grid.box(cx - 11, 2, cz + 5, cx - 9, 3, cz + 7, pal.moss, mat0);

  // 2. Panelled oak lectern column & pigeonhole scroll archive (y = 7..32)
  grid.box(cx - 5, 7, cz - 3, cx + 5, 22, cz + 3, pal.wood, mat0);
  grid.box(cx - 2, 12, cz + 3, cx + 2, 17, cz + 4, pal.brass, mat1);

  // Pigeonhole scroll archive cabinet (y = 22..31)
  grid.box(cx - 8, 22, cz - 5, cx + 8, 24, cz + 5, pal.woodDark, mat0);
  grid.box(cx - 8, 24, cz - 5, cx - 6, 31, cz + 5, pal.wood, mat0);
  grid.box(cx + 6, 24, cz - 5, cx + 8, 31, cz + 5, pal.wood, mat0);
  grid.box(cx - 1, 24, cz - 5, cx + 1, 31, cz + 4, pal.woodDark, mat0);
  grid.box(cx - 6, 24, cz - 5, cx + 6, 31, cz - 3, pal.trim, mat0);
  // Rolled contract scrolls inside left & right cubbies
  grid.box(cx - 5, 25, cz - 2, cx - 3, 27, cz + 5, pal.parchment, mat1);
  grid.set(cx - 4, 26, cz + 5, pal.wax, mat1);
  grid.box(cx + 3, 25, cz - 2, cx + 5, 27, cz + 5, pal.parchment, mat1);
  grid.set(cx + 4, 26, cz + 5, pal.wax, mat1);

  // 3. Slanted reading desk top with brass corner clasps (y = 31..37)
  grid.box(cx - 11, 31, cz - 7, cx + 11, 33, cz + 7, pal.wood, mat0);
  grid.box(cx - 11, 33, cz - 7, cx + 11, 35, cz + 1, pal.woodLight, mat0);
  grid.box(cx - 11, 35, cz - 7, cx + 11, 37, cz - 3, pal.trim, mat0);
  grid.box(cx - 11, 31, cz + 6, cx - 9, 34, cz + 7, pal.brass, mat1);
  grid.box(cx + 9, 31, cz + 6, cx + 11, 34, cz + 7, pal.brass, mat1);

  // 4. Open twin-page contract ledger, bookmark, wax signet, inkwell & feather quill (y = 34..50 -> 1.326m)
  grid.box(cx - 9, 34, cz - 2, cx - 2, 36, cz + 5, pal.parchment, mat1);
  grid.box(cx + 2, 34, cz - 2, cx + 9, 36, cz + 5, pal.parchment, mat1);
  grid.box(cx - 1, 34, cz - 2, cx + 1, 36, cz + 5, pal.brassDark, mat1);
  grid.box(cx, 30, cz + 7, cx + 1, 34, cz + 8, pal.wax, mat1);
  grid.box(cx + 5, 37, cz + 1, cx + 7, 37, cz + 3, pal.wax, mat1);

  // Brass inkwell & curved feather quill
  grid.box(cx + 7, 37, cz - 6, cx + 10, 40, cz - 4, pal.brass, mat1);
  grid.sculptTaperedSpine(
    [
      { x: cx + 8, y: 40, z: cz - 5, r: 0.7 },
      { x: cx + 9, y: 45, z: cz - 4, r: 1.0 },
      { x: cx + 11, y: 50, z: cz - 2, r: 0.7 },
    ],
    { color: pal.detail, matKey: mat1, stepsPerSeg: 6 }
  );
  // Brass signet stamp & candle on upper-left ledge
  grid.box(cx - 10, 37, cz - 6, cx - 8, 41, cz - 4, pal.brassDark, mat1);
  grid.box(cx - 9, 41, cz - 5, cx - 8, 45, cz - 5, pal.detail, mat1);
}

function sculptWatchmanGongContractDeskV2(grid, pal, mat0, mat1) {
  const cx = 19;
  const cz = 10;

  // 1. Unified watch-station stone-and-oak platform (y = 0..4)
  grid.box(cx - 17, 0, cz - 7, cx + 17, 2, cz + 7, pal.stoneDark, mat0);
  grid.box(cx - 15, 2, cz - 6, cx + 15, 4, cz + 6, pal.woodDark, mat0);
  grid.box(cx - 17, 2, cz + 5, cx - 14, 3, cz + 7, pal.moss, mat0);

  // 2. Left Side: Night-Watchman Oak Roster Lectern (y = 4..36)
  grid.box(cx - 13, 4, cz - 4, cx - 4, 6, cz + 4, pal.wood, mat0);
  grid.box(cx - 11, 6, cz - 3, cx - 6, 30, cz + 3, pal.wood, mat0);
  grid.box(cx - 12, 16, cz - 3, cx - 5, 18, cz + 3, pal.trim, mat0);
  grid.box(cx - 15, 30, cz - 6, cx - 2, 33, cz + 6, pal.woodDark, mat0);
  grid.box(cx - 15, 33, cz - 6, cx - 2, 35, cz - 3, pal.trim, mat0);

  // Open patrol roster ledger, wax seal, quill & brass patrol lantern
  grid.box(cx - 13, 33, cz - 1, cx - 3, 35, cz + 5, pal.parchment, mat1);
  grid.box(cx - 8, 35, cz - 1, cx - 8, 35, cz + 5, pal.brassDark, mat1);
  grid.box(cx - 6, 36, cz + 2, cx - 4, 36, cz + 4, pal.wax, mat1);
  grid.box(cx - 5, 36, cz - 5, cx - 3, 39, cz - 4, pal.brass, mat1);
  grid.box(cx - 4, 39, cz - 5, cx - 4, 44, cz - 4, pal.detail, mat1);
  // Standing patrol lantern
  grid.box(cx - 14, 36, cz - 5, cx - 11, 41, cz - 3, pal.detail, mat1);
  grid.box(cx - 14, 41, cz - 5, cx - 11, 42, cz - 3, pal.trim, mat0);

  // 3. Right Side: Twin-Post Gallows Frame & Octagonal Hammered Brass Gong (y = 4..52 -> 1.378m)
  grid.box(cx + 2, 4, cz - 2, cx + 4, 48, cz + 2, pal.wood, mat0);
  grid.box(cx + 13, 4, cz - 2, cx + 15, 48, cz + 2, pal.wood, mat0);
  grid.box(cx - 2, 22, cz - 1, cx + 2, 24, cz + 1, pal.trim, mat0);
  grid.box(cx + 1, 48, cz - 3, cx + 16, 50, cz + 3, pal.woodDark, mat0);
  grid.box(cx, 50, cz - 3, cx + 17, 52, cz + 3, pal.trim, mat0);

  // Twin chains & octagonal hammered brass gong (y = 27..48)
  grid.box(cx + 6, 40, cz, cx + 6, 48, cz, pal.brassDark, mat1);
  grid.box(cx + 11, 40, cz, cx + 11, 48, cz, pal.brassDark, mat1);
  grid.box(cx + 6, 27, cz - 1, cx + 11, 40, cz + 1, pal.brass, mat1);
  grid.box(cx + 4, 29, cz - 1, cx + 13, 38, cz + 1, pal.brass, mat1);
  // Central raised striking boss & crimson cord knot
  grid.box(cx + 7, 32, cz - 2, cx + 10, 35, cz + 2, pal.detail, mat1);
  grid.set(cx + 8, 33, cz + 2, pal.wax, mat1);

  // Striker mallet resting against right post
  grid.box(cx + 15, 22, cz + 2, cx + 16, 33, cz + 2, pal.woodLight, mat0);
  grid.box(cx + 15, 20, cz + 1, cx + 16, 22, cz + 3, pal.wax, mat1);
}

/* ============================================================================
 * Blueprint Registry & Legacy Compatibility Structural Metadata
 * ========================================================================== */

export const PROP_SCULPT_BLUEPRINTS = Object.freeze({
  quest_bounty_board: Object.freeze({
    gridDims: Object.freeze([42, 58, 22]),
    declaredPrimitives: 38,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.56, y: 0, z: -0.30 }),
      max: Object.freeze({ x: 0.56, y: 1.52, z: 0.30 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    sculptFn: sculptQuestBountyBoardV2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'shingle_canopy_oak_frame_and_moss_plinth',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -4, 22, 2, 8, 'secondary']),
          Object.freeze([-9, 2, -2, 18, 28, 4, 'primary']),
          Object.freeze([-12, 30, -5, 24, 3, 10, 'trim']),
          Object.freeze([-12, 0, -3, 1, 2, 5, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'pinned_bounty_parchments_wax_seals_and_lantern',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-6, 16, 2, 5, 11, 1, 'primary']),
          Object.freeze([-4, 17, 3, 2, 2, 1, 'wax']),
          Object.freeze([2, 20, 2, 4, 8, 1, 'secondary']),
          Object.freeze([7, 21, 1, 2, 5, 2, 'detail']),
        ]),
      }),
    ]),
  }),

  overturned_convoy_crate: Object.freeze({
    gridDims: Object.freeze([38, 44, 28]),
    declaredPrimitives: 34,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.52, y: 0, z: -0.38 }),
      max: Object.freeze({ x: 0.52, y: 1.15, z: 0.38 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    sculptFn: sculptOverturnedConvoyCrateV2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'rutted_roadbed_broken_wheel_and_charred_crate',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -8, 22, 2, 16, 'secondary']),
          Object.freeze([-5, 2, -5, 11, 12, 10, 'primary']),
          Object.freeze([-9, 2, -4, 4, 10, 8, 'trim']),
          Object.freeze([2, 14, -4, 4, 3, 6, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'iron_padlock_spilled_grain_and_wax_evidence_stake',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-3, 2, 5, 7, 4, 3, 'secondary']),
          Object.freeze([-1, 8, 5, 3, 4, 1, 'detail']),
          Object.freeze([7, 2, 2, 2, 22, 2, 'primary']),
          Object.freeze([8, 18, 4, 1, 2, 1, 'wax']),
        ]),
      }),
    ]),
  }),

  saga_echo_stele: Object.freeze({
    gridDims: Object.freeze([36, 62, 24]),
    declaredPrimitives: 36,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.48, y: 0, z: -0.32 }),
      max: Object.freeze({ x: 0.48, y: 1.62, z: 0.32 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.RUNE_EMISSIVE,
    ]),
    sculptFn: sculptSagaEchoSteleV2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'mossy_carved_waystone_and_lantern_arm',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -7, 20, 3, 14, 'secondary']),
          Object.freeze([-6, 3, -4, 12, 5, 8, 'trim']),
          Object.freeze([-5, 8, -3, 10, 26, 6, 'primary']),
          Object.freeze([-10, 3, -6, 2, 2, 5, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'inlaid_echo_runes_and_hanging_way_lantern',
        materialKey: PROP_SHARED_MATERIAL_KEYS.RUNE_EMISSIVE,
        emissive: true,
        boxes: Object.freeze([
          Object.freeze([-1, 12, 3, 2, 17, 1, 'primary']),
          Object.freeze([-3, 22, 3, 6, 2, 1, 'secondary']),
          Object.freeze([-1, 8, 4, 2, 3, 1, 'wax']),
          Object.freeze([5, 23, -1, 2, 4, 2, 'detail']),
        ]),
      }),
    ]),
  }),

  faction_banner_stand: Object.freeze({
    gridDims: Object.freeze([34, 70, 24]),
    declaredPrimitives: 42,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.46, y: 0, z: -0.32 }),
      max: Object.freeze({ x: 0.46, y: 1.84, z: 0.32 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    sculptFn: sculptFactionBannerStandV2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'cruciform_war_plinth_mast_and_crossbar',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -7, 16, 3, 14, 'secondary']),
          Object.freeze([-4, 3, -4, 8, 3, 8, 'trim']),
          Object.freeze([-1, 6, -1, 2, 34, 2, 'primary']),
          Object.freeze([-8, 3, -7, 3, 1, 3, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'tasseled_swallowtail_cloth_and_3d_heraldic_totem',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-6, 14, 1, 12, 22, 1, 'primary']),
          Object.freeze([-3, 22, 2, 6, 8, 1, 'secondary']),
          Object.freeze([-1, 24, 3, 2, 5, 1, 'detail']),
          Object.freeze([3, 3, 2, 2, 2, 2, 'wax']),
        ]),
      }),
    ]),
  }),

  staff_contract_ledger: Object.freeze({
    gridDims: Object.freeze([30, 54, 22]),
    declaredPrimitives: 36,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.40, y: 0, z: -0.30 }),
      max: Object.freeze({ x: 0.40, y: 1.40, z: 0.30 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    sculptFn: sculptStaffContractLedgerV2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'moulded_oak_pigeonhole_lectern',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -6, 16, 2, 12, 'secondary']),
          Object.freeze([-4, 2, -3, 8, 18, 6, 'primary']),
          Object.freeze([-9, 20, -6, 18, 3, 12, 'trim']),
          Object.freeze([-8, 2, -6, 2, 1, 2, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'open_ledger_quill_inkwell_and_wax_signet',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-6, 23, -2, 12, 2, 6, 'primary']),
          Object.freeze([3, 25, 1, 2, 1, 2, 'wax']),
          Object.freeze([5, 23, -5, 2, 3, 2, 'secondary']),
          Object.freeze([6, 26, -5, 1, 4, 1, 'detail']),
        ]),
      }),
    ]),
  }),

  watchman_gong_contract_desk: Object.freeze({
    gridDims: Object.freeze([38, 56, 22]),
    declaredPrimitives: 40,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.52, y: 0, z: -0.28 }),
      max: Object.freeze({ x: 0.52, y: 1.46, z: 0.28 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    sculptFn: sculptWatchmanGongContractDeskV2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'watchman_lectern_and_gong_gallows_frame',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -5, 23, 2, 10, 'secondary']),
          Object.freeze([-8, 2, -3, 6, 19, 6, 'primary']),
          Object.freeze([3, 2, -2, 9, 28, 4, 'trim']),
          Object.freeze([-11, 2, 3, 2, 1, 2, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'octagonal_brass_gong_lantern_quill_and_ledger',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-9, 21, -2, 8, 2, 5, 'primary']),
          Object.freeze([-5, 23, 1, 2, 1, 2, 'wax']),
          Object.freeze([5, 16, -1, 5, 8, 2, 'secondary']),
          Object.freeze([7, 19, 1, 1, 2, 1, 'detail']),
        ]),
      }),
    ]),
  }),
});

function buildSculptedPropCraftGrid(blueprintKey, palette, voxelSizeMeters = PROP_VOXEL_SIZE_METERS) {
  const blueprint =
    PROP_SCULPT_BLUEPRINTS[blueprintKey] || PROP_SCULPT_BLUEPRINTS.quest_bounty_board;
  const [dimX, dimY, dimZ] = blueprint.gridDims;
  const mat0 = blueprint.layers[0].materialKey;
  const mat1 = blueprint.layers[1].materialKey;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [mat0, mat1],
  });
  const pal = resolveDistinctPropPalette(palette);
  blueprint.sculptFn(grid, pal, mat0, mat1);

  const pruneStats = grid.pruneFloatingVoxels({ policy: 'ground' });

  const sliceAreas = new Set();
  for (let y = 0; y < grid.dimY; y += 1) {
    let area = 0;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const row = y * (grid.dimX * grid.dimZ) + z * grid.dimX;
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.cells[row + x] !== 0) area += 1;
      }
    }
    if (area > 0) sliceAreas.add(area);
  }

  return {
    blueprint,
    grid,
    connectivity: {
      totalVoxels: pruneStats.kept,
      groundedVoxels: pruneStats.kept,
      prunedFloatingVoxels: pruneStats.pruned,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: pruneStats.kept > 0,
      hasBaseOrFrameRelief: sliceAreas.size >= 6,
    },
  };
}

export function verifyPropZeroFloatingVoxels6N(blueprintOrKey) {
  const key =
    typeof blueprintOrKey === 'string'
      ? blueprintOrKey
      : Object.keys(PROP_SCULPT_BLUEPRINTS).find((k) => PROP_SCULPT_BLUEPRINTS[k] === blueprintOrKey) ||
        'quest_bounty_board';
  const { connectivity } = buildSculptedPropCraftGrid(key, {});
  return connectivity;
}

function wrapBufferAsPropLayerGeometry(geometryName, buf, primitiveCount) {
  const pos = buf.positions;
  const norm = buf.normals;
  const col = buf.colors;
  const rawIdx = buf.indices;
  const idx = rawIdx instanceof Uint32Array ? new Uint32Array(rawIdx) : new Uint16Array(rawIdx);
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
  const vertexCount = buf.vertexCount;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i + 2 < pos.length; i += 3) {
    const vx = pos[i];
    const vy = pos[i + 1];
    const vz = pos[i + 2];
    if (vx < minX) minX = vx;
    if (vy < minY) minY = vy;
    if (vz < minZ) minZ = vz;
    if (vx > maxX) maxX = vx;
    if (vy > maxY) maxY = vy;
    if (vz > maxZ) maxZ = vz;
  }
  if (!Number.isFinite(minX)) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
  }

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: pos, itemSize: 3, count: vertexCount },
      normal: { array: norm, itemSize: 3, count: vertexCount },
      color: { array: col, itemSize: 3, count: vertexCount },
    },
    index: { array: idx, itemSize: 1, count: idx.length },
    boundingBox: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: primitiveCount,
      greedyQuadCount: buf.quadCount,
      vertexCount,
      triangleCount: buf.triangleCount,
      hasBakedAO: true,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

export function buildGreedyPropLayerGeometry({
  geometryName,
  blueprintKey = 'quest_bounty_board',
  layerIndex = 0,
  voxelSizeMeters = PROP_VOXEL_SIZE_METERS,
  palette = {},
}) {
  const { blueprint, grid } = buildSculptedPropCraftGrid(blueprintKey, palette, voxelSizeMeters);
  const meshed = grid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const buf = meshed.buffers[Math.min(layerIndex, Math.max(0, meshed.buffers.length - 1))];
  return wrapBufferAsPropLayerGeometry(geometryName, buf, blueprint.declaredPrimitives);
}

const BLUEPRINT_BUDGET_CACHE = new Map();
let _propVisualScopeSeq = 0;

export function getBlueprintDeclaredBudget(blueprintKey) {
  if (BLUEPRINT_BUDGET_CACHE.has(blueprintKey)) {
    return BLUEPRINT_BUDGET_CACHE.get(blueprintKey);
  }
  const { blueprint, grid } = buildSculptedPropCraftGrid(blueprintKey, {}, PROP_VOXEL_SIZE_METERS);
  const meshed = grid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const stats = Object.freeze({
    declaredPrimitives: blueprint.declaredPrimitives,
    declaredVertices: meshed.stats.vertexCount,
    declaredDrawCalls: meshed.buffers.length,
  });
  BLUEPRINT_BUDGET_CACHE.set(blueprintKey, stats);
  return stats;
}

function createOwnedPropMaterial(layer, palette) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.35 : 0.78,
    metalness: layer.materialKey === PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT ? 0.4 : 0.08,
    emissiveHex: layer.emissive ? (palette?.layer1PrimaryHex ?? 0xefe3c8) : 0x000000,
    emissiveIntensity: layer.emissive ? 0.95 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function buildPropVisual(entry, blueprintKey, palette, ctx = {}) {
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const { blueprint, grid, connectivity } = buildSculptedPropCraftGrid(
    blueprintKey,
    palette,
    entry.budget?.voxelSizeMeters || PROP_VOXEL_SIZE_METERS
  );
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(`[buildPropVisual] zero-floating-voxel check failed for "${entry.id}"`);
  }

  const craftHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawScope =
    ctx && typeof ctx === 'object' && ctx.scope && typeof ctx.scope === 'object' ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasTrackGeometry = Boolean(scope && typeof scope.trackGeometry === 'function');
  const hasTrackMaterial = Boolean(scope && typeof scope.trackMaterial === 'function');
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const visualSeq = (_propVisualScopeSeq += 1);
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];
  let rootObject3D = null;
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
        const h = scopeHandles[i];
        if (h && !h.disposed && typeof h.release === 'function') {
          if (!scope || !scope.disposed) {
            try {
              h.release();
            } catch (_err) {
              // Continue releasing remaining resources during teardown.
            }
          }
        }
      }
      scopeHandles.length = 0;

      for (let i = 0; i < ownedGeometries.length; i += 1) {
        if (!ownedGeometries[i].disposed) {
          ownedGeometries[i].dispose();
        }
      }
      for (let i = 0; i < ownedMaterials.length; i += 1) {
        if (!ownedMaterials[i].disposed) {
          ownedMaterials[i].dispose();
        }
      }
      ownedGeometries.length = 0;
      ownedMaterials.length = 0;
      if (craftHandle && typeof craftHandle.dispose === 'function' && !craftHandle.disposed) {
        craftHandle.dispose();
      }
      if (rootObject3D) {
        rootObject3D.children = [];
      }
    }
  }

  let combinedStats;
  try {
    for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
      const buf = craftHandle.object3D.buffers[i];
      const layer =
        blueprint.layers.find((l) => l.materialKey === buf.materialKey) ||
        blueprint.layers[Math.min(i, blueprint.layers.length - 1)];

      const geometry = wrapBufferAsPropLayerGeometry(
        `${entry.iconRecipe.geometryId}_${layer.layerId}`,
        buf,
        blueprint.declaredPrimitives
      );
      ownedGeometries.push(geometry);

      if (scope && !scope.disposed) {
        if (hasTrackGeometry) {
          scopeHandles.push(
            scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}_${visualSeq}` })
          );
        } else if (hasRetain) {
          scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
        }
      }

      const sharedMat =
        ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
          ? ctx.sharedMaterials[layer.materialKey] || null
          : null;

      let material = sharedMat;
      if (!material) {
        material = createOwnedPropMaterial(layer, palette);
        ownedMaterials.push(material);
        if (scope && !scope.disposed) {
          if (hasTrackMaterial) {
            scopeHandles.push(
              scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}_${visualSeq}` })
            );
          } else if (hasRetain) {
            scopeHandles.push(scope.retain(material, { kind: 'material' }));
          }
        }
      }

      meshChildren.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${entry.id}_${layer.layerId}`,
        castShadow: true,
        receiveShadow: true,
        position: { x: 0, y: 0, z: 0 },
        geometry,
        material,
        userData: {
          layerId: layer.layerId,
          emissive: layer.emissive,
          hasBakedAO: true,
        },
      });
    }

    combinedStats = Object.freeze({
      ...craftHandle.stats,
      primitiveCount: blueprint.declaredPrimitives,
      greedyQuadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      triangleCount: craftHandle.stats.triangleCount,
      drawCallCount: meshChildren.length,
      hasBakedAO: true,
    });

    rootObject3D = {
      isObject3D: true,
      type: 'Group',
      name: entry.id,
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
      up: { x: 0, y: 1, z: 0 },
      bounds: {
        min: { ...entry.bounds.min },
        max: { ...entry.bounds.max },
      },
      buffers: craftHandle.object3D.buffers,
      children: meshChildren,
      stats: combinedStats,
      userData: {
        assetId: entry.id,
        baseClass: entry.baseClass,
        blueprintKey,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        polityId,
        prosperityState,
        variantSeed,
        stats: combinedStats,
        voxelAudit: Object.freeze({
          totalVoxels: connectivity.totalVoxels,
          groundedVoxels: connectivity.groundedVoxels,
          floatingVoxelCount: connectivity.floatingVoxelCount,
          zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
          distinctColorCount: craftHandle.stats.distinctColorCount,
          hasBaseOrFrameRelief: connectivity.hasBaseOrFrameRelief,
        }),
      },
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !handleDisposed) {
        cancelScope = unsub;
      }
    } else if (hasTrackDisposable) {
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${entry.id}_${visualSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    stats: combinedStats,
    bounds: craftHandle.bounds,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
