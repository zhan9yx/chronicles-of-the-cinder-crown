/**
 * @file src/content/packs/wardrobe/garmentCatalog.js
 * 35 V2-sculpted cross-civilization & everyday adventurer micro-voxel garments across all 7
 * FASHION_SLOTS (7 slots x 5 garments: 21 C2 cultural outfits + 14 C5 adventurer garments)
 * for `pack_c2_wardrobe_fashion_dyes` (Resculpt Wave R2-04a).
 *
 * Every garment builds via `VoxelCraftKernel` (`voxelSizeMeters: 0.018-0.026m`), uses 1-voxel
 * thin `sculptThinMembrane` & `sculptPleatedDrapeCurtain` (`thickness: 1`) for capes, mantles,
 * skirts, veils, plumes, and sash streamers, and measures `650..2400v` at LOD0.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  CH_EMPTY,
  CH_PRIMARY,
  CH_SECONDARY,
  CH_FIXED,
  SHADE_BASE,
  SHADE_DARK,
  SHADE_DEEP,
  SHADE_HIGHLIGHT,
  SHADE_LIGHT,
  WARDROBE_SHARED_MATERIAL_KEYS,
  resolveSpecShellOffset,
  GarmentMicroVoxelGrid,
  buildGarmentVisualHandle,
} from './garmentVoxelMesher.js';
import { C5_ADVENTURER_GARMENT_SPECS } from './c5AdventurerGarments.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const PACK_ID = 'pack_c2_wardrobe_fashion_dyes';
const EXPECTED_DECLARED_DRAW_CALLS = 2;
const GARMENT_MAX_PRIMITIVES = 84;
const GARMENT_MAX_VERTICES = 4200;
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertCleanMetricsKeys(obj, allowedKeys, label) {
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${PACK_ID} descriptorMetrics.json`);
    }
  }
}

function freezeMeasuredVec3(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid vector "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, DESCRIPTOR_METRICS_AXIS_KEYS, label);
  const out = {};
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = val === 0 ? 0 : val;
  }
  return Object.freeze(out);
}

function readSafeMetricsInt(obj, key, label, minValue) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < minValue) {
    throw new TypeError(`Invalid integer "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return val === 0 ? 0 : val;
}

function buildDescriptorMetricsIndex(doc) {
  if (!isPlainMetricsObject(doc)) {
    throw new TypeError(`${PACK_ID} descriptorMetrics.json root must be a plain object`);
  }
  assertCleanMetricsKeys(doc, DESCRIPTOR_METRICS_TOP_KEYS, '$');
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== PACK_ID) {
    throw new Error(`Mismatched descriptorMetrics.json packId: expected "${PACK_ID}", got ${JSON.stringify(packId)}`);
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${PACK_ID} descriptorMetrics.json rows must be an array`);
  }
  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    if (!isPlainMetricsObject(row)) {
      throw new TypeError(`${PACK_ID} descriptorMetrics.json ${rowPath} must be a plain object`);
    }
    assertCleanMetricsKeys(row, DESCRIPTOR_METRICS_ROW_KEYS, rowPath);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;
    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(metrics, null, `${rowPath}.metrics`);
    const rawBounds = readOwnMetricsData(metrics, 'bounds', `${rowPath}.metrics.bounds`);
    if (!isPlainMetricsObject(rawBounds)) {
      throw new TypeError(`Invalid bounds for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(rawBounds, DESCRIPTOR_METRICS_BOUNDS_KEYS, `${rowPath}.metrics.bounds`);
    const min = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'min', `${rowPath}.metrics.bounds.min`),
      `${rowPath}.metrics.bounds.min`
    );
    const max = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'max', `${rowPath}.metrics.bounds.max`),
      `${rowPath}.metrics.bounds.max`
    );
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (min[axis] > max[axis]) {
        throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
      }
    }
    const declaredVertices = readSafeMetricsInt(
      metrics,
      'declaredVertices',
      `${rowPath}.metrics.declaredVertices`,
      1
    );
    const declaredPrimitives = readSafeMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`,
      1
    );
    const declaredDrawCalls = readSafeMetricsInt(
      metrics,
      'declaredDrawCalls',
      `${rowPath}.metrics.declaredDrawCalls`,
      0
    );
    const voxelSizeMeters = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    metricsById.set(
      id,
      Object.freeze({
        bounds: Object.freeze({ min, max }),
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function getMeasuredGarmentMetrics(spec) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_VOXEL_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  if (measured.declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
    );
  }
  if (measured.declaredVertices > GARMENT_MAX_VERTICES) {
    throw new RangeError(
      `descriptorMetrics.json declaredVertices exceeds budget for "${spec.id}": stored=${measured.declaredVertices}, max=${GARMENT_MAX_VERTICES}`
    );
  }
  if (measured.declaredPrimitives > GARMENT_MAX_PRIMITIVES) {
    throw new RangeError(
      `descriptorMetrics.json declaredPrimitives exceeds budget for "${spec.id}": stored=${measured.declaredPrimitives}, max=${GARMENT_MAX_PRIMITIVES}`
    );
  }
  return measured;
}

export const WARDROBE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

const HW_AGED_BRASS = 0xc69846;
const HW_ROYAL_GOLD = 0xd9ad4e;
const HW_STERLING_SILVER = 0xd3dbe6;
const HW_STARFALL_VEINSILVER = 0xa8c6e8;
const HW_DARK_IRON = 0x454c57;
const HW_WHITE_PLUME = 0xf1eee6;
const HW_OPTIC_GLASS = 0x99e6f2;
const HW_AMBER_LENS = 0xd99238;
const HW_EMERALD_VIAL = 0x52b788;
const HW_WHITE_JADE = 0xe6f0e8;

/* ============================================================================
 * 1. headwear_hat Sculptors (3 C2 cultural hats, 0.020-0.022m)
 * ========================================================================== */

function sculptPlumedBeret() {
  const g = new GarmentMicroVoxelGrid(20, 14, 22, 0.022);
  // Gold-brocade brow headband (`y = 0..1`) + tilted puffed velvet beret crown (`y = 2..6`)
  g.octagonalShellBand(10, 11, 0, 1, 6, 6, 2, CH_SECONDARY, SHADE_BASE);
  g.embroideredPipingRing(10, 11, 0, 6, 6, CH_SECONDARY);
  g.octagonalShellBand(11, 11, 2, 4, 7, 7, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(11, 11, 5, 6, 5, 5, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.box(6, 3, 7, 9, 4, 15, CH_PRIMARY, SHADE_DEEP);
  g.box(14, 3, 7, 17, 5, 15, CH_PRIMARY, SHADE_LIGHT);
  // Silver feather brooch clasp on left temple + 1-voxel thin sweeping white plume (`sculptThinMembrane`)
  g.box(3, 2, 11, 4, 4, 13, CH_FIXED, HW_STERLING_SILVER);
  g.setFixed(3, 3, 12, HW_ROYAL_GOLD);
  g.sculptThinMembrane(
    { x: 3, y: 4, z: 12 },
    { x: 2, y: 10, z: 4 },
    { x: 4, y: 6, z: 6 },
    { thickness: 1, steps: 16, channel: CH_FIXED, shade: HW_WHITE_PLUME, edgeChannel: CH_FIXED, edgeShade: HW_WHITE_PLUME }
  );
  return g;
}

function sculptStarlightCirclet() {
  const g = new GarmentMicroVoxelGrid(18, 14, 18, 0.020);
  // 1-voxel thin rear silk tie ribbons (`sculptThinMembrane`, `y = 0..4`)
  g.sculptThinMembrane(
    { x: 8, y: 4, z: 3 },
    { x: 7, y: 0, z: 2 },
    { x: 10, y: 0, z: 2 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  // Inner velvet liner & openwork Veinsilver brow band (`y = 4..6`)
  g.octagonalShellBand(9, 9, 4, 5, 6, 6, 1, CH_PRIMARY, SHADE_DARK);
  g.embroideredPipingRing(9, 9, 4, 6, 6, CH_SECONDARY);
  g.octagonalShellBand(9, 9, 6, 6, 6, 6, 1, CH_FIXED, HW_STARFALL_VEINSILVER);
  // Rising center prism spire & flanking celestial gold crests
  g.box(8, 7, 14, 10, 9, 15, CH_FIXED, HW_STARFALL_VEINSILVER);
  g.box(9, 9, 14, 9, 12, 15, CH_FIXED, HW_OPTIC_GLASS);
  g.box(6, 7, 14, 6, 9, 14, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(12, 7, 14, 12, 9, 14, CH_SECONDARY, SHADE_HIGHLIGHT);
  // Side temple astrolabe drops grounded at y = 0..5
  g.box(3, 0, 9, 3, 5, 10, CH_FIXED, HW_ROYAL_GOLD);
  g.box(15, 0, 9, 15, 5, 10, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

function sculptAdmiralTricorn() {
  const g = new GarmentMicroVoxelGrid(20, 12, 22, 0.022);
  // Moulded naval felt crown dome (`y = 0..5`, occluded upper dome)
  g.octagonalShellBand(10, 11, 0, 1, 5, 5, 1, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 11, 2, 4, 5, 5, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 11, 5, 5, 4, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Three 1-voxel-thin upturned triangular cocked brim flaps (`sculptThinMembrane`)
  g.sculptThinMembrane(
    { x: 3, y: 2, z: 6 },
    { x: 10, y: 2, z: 18 },
    { x: 6, y: 6, z: 12 },
    { thickness: 1, steps: 16, channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.sculptThinMembrane(
    { x: 17, y: 2, z: 6 },
    { x: 10, y: 2, z: 18 },
    { x: 14, y: 6, z: 12 },
    { thickness: 1, steps: 16, channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.box(4, 2, 5, 16, 5, 5, CH_PRIMARY, SHADE_DEEP);
  g.box(4, 5, 5, 16, 5, 5, CH_SECONDARY, SHADE_HIGHLIGHT);
  // Naval cockade & brass anchor buckle on left brim fold
  g.box(5, 3, 11, 6, 5, 13, CH_SECONDARY, SHADE_BASE);
  g.box(4, 3, 11, 5, 5, 13, CH_FIXED, HW_AGED_BRASS);
  g.setFixed(4, 4, 12, HW_ROYAL_GOLD);
  return g;
}

/* ============================================================================
 * 2. face_accessory Sculptors (3 C2 face accessories, 0.018-0.020m)
 * ========================================================================== */

function sculptBrassMonocle() {
  const g = new GarmentMicroVoxelGrid(18, 14, 18, 0.018);
  // Velvet-padded brow & left-temple stabilizer strap (`x = 4..12, y = 5..7, z = 3..13`)
  g.box(4, 5, 3, 5, 7, 13, CH_PRIMARY, SHADE_BASE);
  g.box(4, 6, 3, 12, 7, 4, CH_PRIMARY, SHADE_DARK);
  g.box(11, 5, 3, 12, 6, 6, CH_PRIMARY, SHADE_DEEP);
  g.box(4, 7, 6, 5, 8, 10, CH_SECONDARY, SHADE_HIGHLIGHT);
  // 1-voxel thin crimson silk lanyard streamer (`sculptThinMembrane`, `y = 0..5`)
  g.sculptThinMembrane(
    { x: 4, y: 5, z: 10 },
    { x: 3, y: 0, z: 11 },
    { x: 6, y: 0, z: 13 },
    {
      thickness: 1,
      steps: 14,
      styleFn: (_u, _v, _w, isEdge, _ix, iy) => ({
        channel: CH_SECONDARY,
        shadeOrHex: iy === 0 || isEdge ? SHADE_HIGHLIGHT : (iy & 1) === 0 ? SHADE_BASE : SHADE_DARK,
      }),
    }
  );
  // Multi-stepped octagonal brass Vernier monocle bezel (`x = 5..12, y = 4..10, z = 13..15`)
  g.box(6, 4, 13, 11, 10, 14, CH_FIXED, HW_AGED_BRASS);
  g.box(5, 5, 13, 12, 9, 14, CH_FIXED, HW_AGED_BRASS);
  g.box(7, 5, 13, 10, 9, 15, CH_FIXED, HW_OPTIC_GLASS);
  g.box(8, 10, 14, 9, 11, 15, CH_FIXED, HW_ROYAL_GOLD);
  // Swing-out secondary micro-loupe turret on outer rim + draped brass chain loop to y = 0
  g.box(2, 6, 13, 4, 8, 15, CH_FIXED, HW_ROYAL_GOLD);
  g.setFixed(3, 7, 15, HW_AMBER_LENS);
  g.box(6, 0, 13, 6, 4, 13, CH_FIXED, HW_AGED_BRASS);
  g.box(7, 1, 13, 8, 2, 14, CH_FIXED, HW_ROYAL_GOLD);
  return g;
}

function sculptMoonveilHalfmask() {
  const g = new GarmentMicroVoxelGrid(18, 14, 18, 0.018);
  // Embroidered temple silk ties (`y = 7..9`) + rear ribbon bow tails (`sculptThinMembrane`, `y = 1..8`)
  g.box(3, 7, 4, 4, 9, 13, CH_SECONDARY, SHADE_BASE);
  g.box(14, 7, 4, 15, 9, 13, CH_SECONDARY, SHADE_DARK);
  g.box(4, 8, 3, 14, 9, 4, CH_SECONDARY, SHADE_BASE);
  g.sculptThinMembrane(
    { x: 6, y: 8, z: 3 },
    { x: 5, y: 1, z: 2 },
    { x: 8, y: 1, z: 2 },
    { thickness: 1, steps: 12, channel: CH_SECONDARY, shade: SHADE_LIGHT, edgeChannel: CH_PRIMARY, edgeShade: SHADE_HIGHLIGHT }
  );
  g.sculptThinMembrane(
    { x: 12, y: 8, z: 3 },
    { x: 10, y: 1, z: 2 },
    { x: 13, y: 1, z: 2 },
    { thickness: 1, steps: 12, channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  // Silver & white-jade elven leaf-vein nose bridge + cheek filigree wings
  g.box(3, 8, 11, 5, 10, 13, CH_FIXED, HW_STERLING_SILVER);
  g.box(13, 8, 11, 15, 10, 13, CH_FIXED, HW_STERLING_SILVER);
  g.box(4, 8, 13, 14, 9, 14, CH_FIXED, HW_STERLING_SILVER);
  g.box(7, 9, 14, 11, 10, 15, CH_FIXED, HW_WHITE_JADE);
  g.setFixed(9, 10, 15, HW_OPTIC_GLASS);
  // 1-voxel thin billowing moon-silk lower face veil (`sculptThinMembrane`, `y = 0..8`)
  g.sculptThinMembrane(
    { x: 4, y: 8, z: 13 },
    { x: 5, y: 0, z: 14 },
    { x: 9, y: 0, z: 15 },
    {
      thickness: 1,
      steps: 16,
      styleFn: (_u, _v, _w, isEdge, ix, iy) => ({
        channel: iy === 0 || isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: iy === 0 ? SHADE_HIGHLIGHT : (ix & 1) === 0 ? SHADE_LIGHT : SHADE_DARK,
      }),
    }
  );
  g.sculptThinMembrane(
    { x: 14, y: 8, z: 13 },
    { x: 9, y: 0, z: 15 },
    { x: 13, y: 0, z: 14 },
    {
      thickness: 1,
      steps: 16,
      styleFn: (_u, _v, _w, isEdge, ix, iy) => ({
        channel: iy === 0 || isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: iy === 0 ? SHADE_HIGHLIGHT : (ix & 1) === 0 ? SHADE_BASE : SHADE_DEEP,
      }),
    }
  );
  g.sculptThinMembrane(
    { x: 4, y: 8, z: 13 },
    { x: 14, y: 8, z: 13 },
    { x: 9, y: 0, z: 15 },
    { thickness: 1, steps: 16, channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  return g;
}

function sculptWindproofGoggles() {
  const g = new GarmentMicroVoxelGrid(20, 12, 18, 0.018);
  // Buckled leather head-strap (`y = 0..4`) with thick snow-fox fur brow & cheek cushion (`y = 4..6`)
  g.octagonalShellBand(10, 8, 0, 4, 7, 6, 1, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 0, 0, 7, 6, 1, CH_PRIMARY, SHADE_DARK);
  g.embroideredPipingRing(10, 8, 2, 7, 6, CH_SECONDARY);
  g.box(5, 4, 13, 15, 6, 15, CH_SECONDARY, SHADE_HIGHLIGHT);
  // Twin dark-iron wind-hooded eye cups + amber crystal snow lenses (`z = 14..16`)
  for (const lx of [5, 11]) {
    g.box(lx, 0, 14, lx + 4, 4, 16, CH_FIXED, HW_DARK_IRON);
    g.box(lx + 1, 1, 15, lx + 3, 3, 16, CH_FIXED, HW_AMBER_LENS);
  }
  g.box(9, 1, 14, 11, 3, 15, CH_SECONDARY, SHADE_DEEP);
  g.buckleClaspZ(10, 2, 1, 1, HW_AGED_BRASS, HW_DARK_IRON);
  return g;
}

/* ============================================================================
 * 3. upper_outfit Sculptors (3 C2 upper outfits, 0.025m)
 * ========================================================================== */

function sculptBrocadeDoublet() {
  const g = new GarmentMicroVoxelGrid(20, 18, 14, 0.025);
  // 1-voxel thin pleated peplum lower skirt (`y = 0..1`, y=1 wallThick=2 bridges into cinched waist)
  g.octagonalShellBand(10, 7, 0, 0, 6, 5, 1, CH_PRIMARY, SHADE_DARK);
  g.embroideredPipingRing(10, 7, 0, 6, 5, CH_SECONDARY);
  g.octagonalShellBand(10, 7, 1, 1, 6, 5, 2, CH_PRIMARY, SHADE_DARK);
  // Cinched waist belt (`y = 2..3`) & tailored velvet torso (`y = 4..12`, occluded core)
  g.octagonalShellBand(10, 7, 2, 3, 5, 4, 0, CH_SECONDARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 4, 12, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  // Hollow gold-brocade standing collar (`y = 13..15`) & front brocade plastron
  g.octagonalShellBand(10, 7, 13, 15, 4, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(9, 13, 9, 11, 15, 12, CH_EMPTY);
  g.box(8, 4, 11, 12, 12, 11, CH_SECONDARY, SHADE_LIGHT);
  // Puffed shoulder wings & tapered sleeves with turned brocade cuffs
  g.box(3, 10, 5, 4, 12, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(16, 10, 5, 17, 12, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(3, 5, 5, 4, 9, 9, CH_PRIMARY, SHADE_BASE);
  g.box(16, 5, 5, 17, 9, 9, CH_PRIMARY, SHADE_BASE);
  g.box(3, 3, 5, 4, 4, 9, CH_SECONDARY, SHADE_LIGHT);
  g.box(16, 3, 5, 17, 4, 9, CH_SECONDARY, SHADE_LIGHT);
  // Double-breasted royal gold buttons & belt buckle
  for (const by of [6, 9, 11]) {
    g.attachFixedZ(8, by, 12, HW_ROYAL_GOLD, false);
    g.attachFixedZ(12, by, 12, HW_ROYAL_GOLD, false);
  }
  g.buckleClaspZ(10, 2, 12, 1, HW_ROYAL_GOLD, HW_AGED_BRASS);
  return g;
}

function sculptLeafveinTunic() {
  const g = new GarmentMicroVoxelGrid(20, 20, 14, 0.025);
  // 1-voxel thin split leaf-petal lower tunic (`sculptPleatedDrapeCurtain`, `y = 0..6`)
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 6,
    topHalfW: 5,
    bottomHalfW: 6,
    topZ: 5,
    flareSteps: 2,
    dirZ: -1,
    centerSlitHalfW: 1,
    slitTopY: 3,
  });
  // Cinched silver-thread waist sash (`y = 6..7`) & cross-lapel sylvan torso (`y = 8..15`)
  g.octagonalShellBand(10, 7, 6, 7, 5, 4, 0, CH_SECONDARY, SHADE_LIGHT);
  g.octagonalShellBand(10, 7, 8, 12, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 13, 15, 6, 4, 0, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.octagonalShellBand(10, 7, 16, 17, 4, 3, 1, CH_SECONDARY, SHADE_BASE);
  g.box(9, 16, 9, 11, 17, 12, CH_EMPTY);
  // 1-voxel thin diagonal front leaf-petal overskirt (`sculptThinMembrane`) + layered leaf pauldrons
  g.sculptThinMembrane(
    { x: 6, y: 6, z: 10 },
    { x: 6, y: 1, z: 12 },
    { x: 14, y: 2, z: 12 },
    { thickness: 1, steps: 12, channel: CH_PRIMARY, shade: SHADE_LIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_HIGHLIGHT }
  );
  g.box(3, 13, 5, 4, 16, 9, CH_SECONDARY, SHADE_BASE);
  g.box(16, 13, 5, 17, 16, 9, CH_SECONDARY, SHADE_BASE);
  g.box(2, 5, 6, 4, 13, 8, CH_PRIMARY, SHADE_DARK);
  g.box(16, 5, 6, 18, 13, 8, CH_PRIMARY, SHADE_DARK);
  // Silver throat brooch & carved white-jade waist buckle
  g.attachFixedZ(10, 14, 12, HW_STERLING_SILVER, true);
  g.box(9, 6, 11, 11, 7, 12, CH_FIXED, HW_WHITE_JADE);
  return g;
}

function sculptRivetedForgecoat() {
  const g = new GarmentMicroVoxelGrid(20, 19, 15, 0.026);
  // Heavy fireproof lizard-hide lower skirt (`y = 0..1`) & riveted forge torso (`y = 2..14`)
  g.octagonalShellBand(10, 7, 0, 0, 6, 5, 1, CH_PRIMARY, SHADE_DEEP);
  g.embroideredPipingRing(10, 7, 0, 6, 5, CH_SECONDARY);
  g.octagonalShellBand(10, 7, 1, 1, 6, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 2, 11, 5, 4, 0, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 12, 14, 6, 4, 0, CH_PRIMARY, SHADE_LIGHT);
  g.octagonalShellBand(10, 7, 15, 16, 4, 3, 1, CH_SECONDARY, SHADE_BASE);
  // 1-voxel thin heavy leather spark-shield front apron (`sculptThinMembrane`) + cuffed sleeves
  g.sculptThinMembrane(
    { x: 6, y: 12, z: 11 },
    { x: 6, y: 1, z: 12 },
    { x: 14, y: 1, z: 12 },
    { thickness: 1, steps: 14, channel: CH_SECONDARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.sculptThinMembrane(
    { x: 6, y: 12, z: 11 },
    { x: 14, y: 12, z: 11 },
    { x: 14, y: 1, z: 12 },
    { thickness: 1, steps: 14, channel: CH_SECONDARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  g.box(2, 6, 5, 4, 14, 9, CH_PRIMARY, SHADE_DARK);
  g.box(16, 6, 5, 18, 14, 9, CH_PRIMARY, SHADE_DARK);
  g.box(2, 4, 5, 4, 5, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.box(16, 4, 5, 18, 5, 9, CH_SECONDARY, SHADE_HIGHLIGHT);
  for (const rx of [7, 13]) {
    for (const ry of [5, 10]) {
      g.attachFixedZ(rx, ry, 13, HW_AGED_BRASS, false);
    }
  }
  g.buckleClaspZ(10, 7, 13, 1, HW_AGED_BRASS, HW_DARK_IRON);
  g.box(3, 14, 6, 5, 15, 8, CH_FIXED, HW_DARK_IRON);
  g.box(15, 14, 6, 17, 15, 8, CH_FIXED, HW_DARK_IRON);
  return g;
}

/* ============================================================================
 * 4. lower_outfit Sculptors (3 C2 lower outfits, 0.025-0.026m)
 * ========================================================================== */

function sculptPleatedBreeches() {
  const g = new GarmentMicroVoxelGrid(18, 22, 13, 0.026);
  for (const lx of [5, 12]) {
    g.octagonalShellBand(lx, 6, 0, 1, 3, 3, 1, CH_SECONDARY, SHADE_DARK);
    g.octagonalShellBand(lx, 6, 2, 15, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    g.box(lx, 4, 9, lx, 15, 9, CH_PRIMARY, SHADE_HIGHLIGHT);
    g.box(lx, 4, 3, lx, 14, 3, CH_PRIMARY, SHADE_DEEP);
    const outerX = lx < 9 ? lx - 3 : lx + 3;
    g.box(outerX, 3, 5, outerX, 15, 7, CH_SECONDARY, SHADE_LIGHT);
    g.box(outerX, 1, 6, outerX, 2, 7, CH_FIXED, HW_STERLING_SILVER);
  }
  g.octagonalShellBand(9, 6, 16, 19, 6, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(9, 6, 20, 20, 6, 4, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  g.buckleClaspZ(9, 19, 10, 1, HW_STERLING_SILVER, HW_ROYAL_GOLD);
  return g;
}

function sculptAstrologerSkirt() {
  const g = new GarmentMicroVoxelGrid(20, 20, 18, 0.026);
  // 1-voxel thin back & side three-tiered astrologer skirt (`sculptPleatedDrapeCurtain`, `y = 0..14`)
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 14,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
  });
  // High cinched waist girdle (`y = 14..17`) + 1-voxel front zodiac brocade tabard (`sculptThinMembrane`)
  g.octagonalShellBand(10, 9, 14, 15, 5, 4, 0, CH_PRIMARY, SHADE_DEEP);
  g.octagonalShellBand(10, 9, 16, 17, 5, 4, 1, CH_SECONDARY, SHADE_BASE);
  g.sculptThinMembrane(
    { x: 6, y: 14, z: 12 },
    { x: 5, y: 1, z: 14 },
    { x: 15, y: 1, z: 14 },
    {
      thickness: 1,
      steps: 16,
      styleFn: (_u, _v, _w, isEdge, ix, iy) => ({
        channel: isEdge || Math.abs(ix - 10) <= 1 ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: iy <= 1 ? SHADE_HIGHLIGHT : isEdge ? SHADE_LIGHT : SHADE_BASE,
      }),
    }
  );
  g.sculptThinMembrane(
    { x: 6, y: 14, z: 12 },
    { x: 14, y: 14, z: 12 },
    { x: 15, y: 1, z: 14 },
    { thickness: 1, steps: 16, channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_LIGHT }
  );
  // Veinsilver waist clasp & three golden star-chart nodes along front tabard
  g.box(9, 16, 13, 11, 17, 14, CH_FIXED, HW_STARFALL_VEINSILVER);
  for (const sy of [4, 8, 12]) {
    g.attachFixedZ(10, sy, 15, HW_ROYAL_GOLD, true);
  }
  return g;
}

function sculptSteppeRidingTrousers() {
  const g = new GarmentMicroVoxelGrid(20, 20, 14, 0.026);
  for (const lx of [5, 14]) {
    // Tightly bound ankle cuffs (`y = 0..4`) flaring into loose steppe riding thighs (`y = 5..13`)
    g.octagonalShellBand(lx, 7, 0, 1, 2, 2, 1, CH_SECONDARY, SHADE_DARK);
    g.octagonalShellBand(lx, 7, 2, 4, 2, 2, 0, CH_SECONDARY, SHADE_BASE);
    g.octagonalShellBand(lx, 7, 5, 13, 4, 3, 0, CH_PRIMARY, SHADE_BASE);
    const outerX = lx < 10 ? lx - 4 : lx + 4;
    const innerX = lx < 10 ? lx + 3 : lx - 3;
    g.box(outerX, 6, 6, outerX, 12, 8, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.box(innerX, 6, 6, innerX, 10, 8, CH_SECONDARY, SHADE_DEEP);
    g.attachFixedZ(lx < 10 ? lx - 2 : lx + 2, 3, 8, HW_AGED_BRASS, true);
  }
  g.octagonalShellBand(10, 7, 14, 17, 7, 4, 0, CH_PRIMARY, SHADE_DARK);
  g.octagonalShellBand(10, 7, 18, 18, 6, 4, 1, CH_SECONDARY, SHADE_LIGHT);
  g.buckleClaspZ(10, 17, 11, 1, HW_AGED_BRASS, HW_ROYAL_GOLD);
  return g;
}

/* ============================================================================
 * 5. footwear_shoes Sculptors (3 C2 paired boot sets, 0.022-0.024m)
 * ========================================================================== */

function sculptCavalierBoots() {
  const g = new GarmentMicroVoxelGrid(18, 18, 16, 0.023);
  for (const bx of [5, 13]) {
    g.box(bx - 2, 0, 3, bx + 2, 1, 6, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 0, 7, bx + 2, 0, 13, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 1, 3, bx + 2, 3, 13, CH_PRIMARY, SHADE_DARK);
    g.box(bx - 1, 2, 10, bx + 1, 4, 13, CH_PRIMARY, SHADE_HIGHLIGHT);
    g.octagonalShellBand(bx, 6, 4, 12, 2, 3, 0, CH_PRIMARY, SHADE_BASE);
    // Flared turned-over suede cavalier cuff (`y = 13..16`, hollow top opening)
    g.octagonalShellBand(bx, 6, 13, 15, 3, 3, 0, CH_SECONDARY, SHADE_LIGHT);
    g.octagonalShellBand(bx, 6, 16, 16, 3, 3, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.box(bx - 2, 4, 7, bx + 2, 4, 9, CH_SECONDARY, SHADE_DEEP);
    const outerX = bx < 9 ? bx - 3 : bx + 3;
    g.setFixed(outerX, 4, 8, HW_STERLING_SILVER);
    g.setFixed(outerX, 14, 6, HW_STERLING_SILVER);
    g.box(bx, 1, 2, bx, 2, 3, CH_FIXED, HW_STERLING_SILVER);
  }
  return g;
}

function sculptVineSoftBoots() {
  const g = new GarmentMicroVoxelGrid(18, 15, 16, 0.022);
  for (const bx of [5, 13]) {
    g.box(bx - 2, 0, 4, bx + 2, 2, 11, CH_PRIMARY, SHADE_DEEP);
    g.box(bx - 1, 1, 11, bx + 1, 3, 13, CH_PRIMARY, SHADE_LIGHT);
    g.octagonalShellBand(bx, 7, 3, 10, 2, 3, 0, CH_PRIMARY, SHADE_BASE);
    for (const ly of [4, 7, 9]) {
      g.box(bx - 2, ly, 9, bx + 2, ly, 10, CH_SECONDARY, SHADE_HIGHLIGHT);
    }
    g.octagonalShellBand(bx, 7, 11, 12, 3, 3, 1, CH_SECONDARY, SHADE_BASE);
    const outerX = bx < 9 ? bx - 2 : bx + 2;
    g.setFixed(outerX, 6, 8, HW_STERLING_SILVER);
    g.setFixed(outerX, 10, 8, HW_STERLING_SILVER);
  }
  return g;
}

function sculptFurSnowboots() {
  const g = new GarmentMicroVoxelGrid(20, 16, 16, 0.024);
  for (const bx of [5, 14]) {
    // Crampon dark-iron lugged sole (`y = 0..1`) + heavy greased snowboot foot (`y = 2..4`)
    g.box(bx - 2, 0, 3, bx + 2, 1, 13, CH_FIXED, HW_DARK_IRON);
    g.box(bx - 2, 2, 3, bx + 2, 4, 13, CH_PRIMARY, SHADE_DEEP);
    g.octagonalShellBand(bx, 7, 5, 10, 3, 3, 0, CH_PRIMARY, SHADE_BASE);
    // Fluffy rolled wolf-fur cuff (`y = 11..14`, hollow top opening)
    g.octagonalShellBand(bx, 7, 11, 13, 3, 4, 0, CH_SECONDARY, SHADE_LIGHT);
    g.octagonalShellBand(bx, 7, 14, 14, 3, 4, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
    g.box(bx - 3, 7, 6, bx + 3, 7, 9, CH_SECONDARY, SHADE_DARK);
    g.box(bx, 6, 10, bx, 9, 11, CH_FIXED, HW_AGED_BRASS);
  }
  return g;
}

/* ============================================================================
 * 6. cloak_backpiece Sculptors (3 C2 cultural capes, 0.025-0.026m)
 * ========================================================================== */

function sculptHeraldicHalfcape() {
  const g = new GarmentMicroVoxelGrid(20, 24, 13, 0.025);
  // 1-voxel thin asymmetric cavalier half-cape swept over left shoulder (`asymmetricLeftOnly: true`)
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 20,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
    asymmetricLeftOnly: true,
  });
  // Diagonal shoulder baldric & stand-collar guard (`y = 19..22`)
  g.octagonalShellBand(9, 7, 19, 21, 5, 3, 2, CH_SECONDARY, SHADE_BASE);
  g.box(8, 19, 9, 12, 21, 12, CH_EMPTY);
  // Embossed golden-lion shoulder medallion & baldric clasp
  g.box(5, 20, 9, 7, 21, 10, CH_FIXED, HW_ROYAL_GOLD);
  g.attachFixedZ(12, 19, 10, HW_AGED_BRASS, true);
  return g;
}

function sculptNebulaMantle() {
  const g = new GarmentMicroVoxelGrid(20, 26, 13, 0.026);
  // 1-voxel thin swallowtail star-track mantle (`centerSlitHalfW: 1, slitTopY: 8`)
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 21,
    topHalfW: 5,
    bottomHalfW: 8,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
    centerSlitHalfW: 1,
    slitTopY: 8,
  });
  // High flared astral stand-collar (`y = 21..24`) & shoulder yoke
  g.octagonalShellBand(10, 7, 20, 21, 6, 3, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.octagonalShellBand(10, 7, 22, 24, 5, 3, 1, CH_SECONDARY, SHADE_LIGHT);
  g.box(8, 20, 9, 12, 24, 12, CH_EMPTY);
  // Veinsilver meridian nodes along spine + twin crescent collar clasps
  for (const sy of [10, 14, 18]) {
    g.attachFixedZ(10, sy, 3, HW_STARFALL_VEINSILVER, false);
  }
  g.attachFixedZ(7, 21, 10, HW_STARFALL_VEINSILVER, true);
  g.attachFixedZ(13, 21, 10, HW_STARFALL_VEINSILVER, true);
  g.attachFixedZ(10, 21, 10, HW_ROYAL_GOLD, true);
  return g;
}

function sculptStormOilskinCape() {
  const g = new GarmentMicroVoxelGrid(20, 22, 14, 0.026);
  // 1-voxel thin stormproof oilskin sea cloak (`y = 0..16`, `bottomHalfW = 7`)
  g.sculptPleatedDrapeCurtain({
    cx: 10,
    y0: 0,
    y1: 16,
    topHalfW: 5,
    bottomHalfW: 7,
    topZ: 6,
    flareSteps: 2,
    dirZ: -1,
  });
  // Double-layered rain-shedding navigator shoulder capelet (`sculptThinMembrane`) + rolled hood
  g.octagonalShellBand(10, 7, 15, 17, 6, 4, 0, CH_SECONDARY, SHADE_BASE);
  g.octagonalShellBand(10, 7, 18, 19, 4, 3, 1, CH_SECONDARY, SHADE_DARK);
  g.box(8, 18, 9, 12, 19, 12, CH_EMPTY);
  g.sculptThinMembrane(
    { x: 4, y: 16, z: 9 },
    { x: 3, y: 11, z: 11 },
    { x: 7, y: 12, z: 10 },
    { thickness: 1, steps: 10, channel: CH_SECONDARY, shade: SHADE_LIGHT, edgeChannel: CH_PRIMARY, edgeShade: SHADE_DARK }
  );
  g.sculptThinMembrane(
    { x: 16, y: 16, z: 9 },
    { x: 17, y: 11, z: 11 },
    { x: 13, y: 12, z: 10 },
    { thickness: 1, steps: 10, channel: CH_SECONDARY, shade: SHADE_LIGHT, edgeChannel: CH_PRIMARY, edgeShade: SHADE_DARK }
  );
  // Brass storm chain clasp & hem storm weights
  g.box(8, 16, 11, 12, 16, 11, CH_FIXED, HW_AGED_BRASS);
  g.attachFixedZ(4, 1, 3, HW_AGED_BRASS, false);
  g.attachFixedZ(16, 1, 3, HW_AGED_BRASS, false);
  return g;
}

/* ============================================================================
 * 7. waist_ornament Sculptors (3 C2 belts/sashes, 0.022m)
 * ========================================================================== */

function sculptSignetRapierSash() {
  const g = new GarmentMicroVoxelGrid(20, 16, 16, 0.022);
  // Wide pleated burgundy silk waist cummerbund (`y = 10..14`)
  g.octagonalShellBand(10, 8, 10, 13, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 14, 14, 6, 5, 1, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.embroideredPipingRing(10, 8, 11, 6, 5, CH_SECONDARY);
  // Left-hip diagonal leather rapier frog + 1-voxel thin fringed silk streamer (`sculptThinMembrane`)
  g.box(3, 4, 7, 4, 10, 9, CH_SECONDARY, SHADE_DARK);
  g.sculptThinMembrane(
    { x: 6, y: 10, z: 12 },
    { x: 4, y: 0, z: 13 },
    { x: 8, y: 0, z: 13 },
    {
      thickness: 1,
      steps: 14,
      styleFn: (_u, _v, _w, isEdge, _ix, iy) => ({
        channel: iy <= 1 || isEdge ? CH_SECONDARY : CH_PRIMARY,
        shadeOrHex: iy <= 1 ? SHADE_HIGHLIGHT : SHADE_LIGHT,
      }),
    }
  );
  // Royal gold buckle & wax-seal signet medal on right front
  g.box(9, 11, 13, 11, 13, 13, CH_FIXED, HW_ROYAL_GOLD);
  g.box(13, 7, 12, 14, 10, 12, CH_FIXED, HW_ROYAL_GOLD);
  g.setFixed(13, 8, 12, HW_AGED_BRASS);
  return g;
}

function sculptApothecaryVialGirdle() {
  const g = new GarmentMicroVoxelGrid(20, 14, 16, 0.022);
  g.octagonalShellBand(10, 8, 8, 11, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.embroideredPipingRing(10, 8, 11, 6, 5, CH_SECONDARY);
  // Right-hip waterproof mugwort herb pouch grounded at y = 0..8
  g.box(15, 0, 6, 17, 6, 10, CH_SECONDARY, SHADE_DARK);
  g.box(15, 6, 6, 17, 8, 10, CH_SECONDARY, SHADE_LIGHT);
  g.setFixed(17, 5, 8, HW_AGED_BRASS);
  // Three corked emerald & amber crystal reagent vials on front-left rack
  for (const vx of [5, 7, 12]) {
    g.box(vx, 4, 12, vx, 7, 13, CH_FIXED, vx === 7 ? HW_AMBER_LENS : HW_EMERALD_VIAL);
    g.setFixed(vx, 8, 13, HW_AGED_BRASS);
  }
  g.buckleClaspZ(10, 9, 13, 1, HW_AGED_BRASS, HW_DARK_IRON);
  return g;
}

function sculptJadeFalconBelt() {
  const g = new GarmentMicroVoxelGrid(20, 16, 16, 0.022);
  g.octagonalShellBand(10, 8, 10, 13, 6, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalShellBand(10, 8, 14, 14, 6, 5, 1, CH_SECONDARY, SHADE_HIGHLIGHT);
  // Hanging steppe diexie leather utility straps (`y = 0..10`) with brass tips
  for (const sx of [4, 15]) {
    g.box(sx, 0, 6, sx, 10, 7, CH_SECONDARY, SHADE_DARK);
    g.box(sx, 0, 9, sx, 10, 10, CH_SECONDARY, SHADE_BASE);
    g.setFixed(sx, 1, 7, HW_AGED_BRASS);
    g.setFixed(sx, 1, 10, HW_AGED_BRASS);
  }
  // Golden sun-falcon center clasp & carved white-jade belt plaques
  g.box(8, 10, 13, 12, 13, 13, CH_FIXED, HW_ROYAL_GOLD);
  g.box(9, 11, 13, 11, 12, 14, CH_FIXED, HW_WHITE_JADE);
  for (const px of [6, 14]) {
    g.attachFixedZ(px, 11, 13, HW_WHITE_JADE, true);
    g.attachFixedZ(px, 11, 3, HW_WHITE_JADE, true);
  }
  return g;
}

/* ============================================================================
 * 21 Original Canonical Wardrobe Specifications (IDs 100% Preserved)
 * ========================================================================== */

const C2_GARMENT_SPECS = [
  {
    id: 'c2_ward_hat_morningstar_plumed_beret',
    name: '晨星白翎天鹅绒宫廷软帽',
    nameEn: 'Morningstar White-Plumed Velvet Court Beret',
    lore: '圣冠王都宫廷觐见与皇家拍卖行雅集盛行的斜裁天鹅绒软帽，帽檐织有晨星金线暗纹，左侧银扣固定一整支雪白鹭翎。',
    slot: 'headwear_hat',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_tailor'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_morningstar_royal_cobalt',
    defaultSecondaryDyeId: 'dye_suncrest_brocade_gold',
    defaultPrimaryHex: 0x264478,
    defaultSecondaryHex: 0xc9a048,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'sunspire', 'royal_court', 'plumed_beret', 'morningstar'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptPlumedBeret,
  },
  {
    id: 'c2_ward_hat_astral_starlight_circlet',
    name: '星陨秘银星轨额冠',
    nameEn: 'Starfall Veinsilver Starlight Circlet',
    lore: '云顶星陨观星修会司星学者佩戴的秘银镂空额冠，正中嵌有折射星辉的棱晶尖峰，两侧耳畔垂落微缩黄铜星盘坠饰。',
    slot: 'headwear_hat',
    shellLayer: 2,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['astral_orrery_spire', 'guild_relic_exchange'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_astral_midnight_indigo',
    defaultSecondaryDyeId: 'dye_celestial_pale_gold',
    defaultPrimaryHex: 0x2d3559,
    defaultSecondaryHex: 0xd8c37e,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'starfall', 'astral', 'scholar', 'circlet'],
    voxelSizeMeters: 0.020,
    sculptFn: sculptStarlightCirclet,
  },
  {
    id: 'c2_ward_hat_greyharbor_admiral_tricorn',
    name: '灰港金边船长三角帽',
    nameEn: 'Greyharbor Gold-Braided Admiral Tricorn',
    lore: '南洋白鸥与灰港舰队远洋船长的标志性防雨毛毡三角帽，三折翘檐滚有防盐蚀金辫边，左檐别着海港同盟黄铜船锚徽章。',
    slot: 'headwear_hat',
    shellLayer: 2,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['greyharbor_harbor_quartermaster', 'couture_atelier'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_greyharbor_storm_navy',
    defaultSecondaryDyeId: 'dye_admiral_braid_gold',
    defaultPrimaryHex: 0x24384a,
    defaultSecondaryHex: 0xc79e4f,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_closed_visor_helm'],
    tags: ['wardrobe', 'headwear_hat', 'whitegull', 'maritime', 'captain', 'tricorn'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptAdmiralTricorn,
  },

  {
    id: 'c2_ward_face_clockwork_brass_monocle',
    name: '考工黄铜刻度单片镜',
    nameEn: 'Clockwork Vernier Brass Monocle',
    lore: '秘银发条考工学会高级技师随身佩戴的游标刻度黄铜单片镜，外侧附有可旋出的微距副镜片与防脱落细铜链，便于鉴定古代机巧铭文。',
    slot: 'face_accessory',
    shellLayer: 3,
    polityId: 'neutral_clockwork_relic_expedition',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['clockwork_expedition_quartermaster', 'royal_auction_hall'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_artisan_walnut_leather',
    defaultSecondaryDyeId: 'dye_crimson_lanyard_silk',
    defaultPrimaryHex: 0x543b2a,
    defaultSecondaryHex: 0x8f3a32,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'clockwork', 'artisan', 'goggles', 'monocle'],
    voxelSizeMeters: 0.018,
    sculptFn: sculptBrassMonocle,
  },
  {
    id: 'c2_ward_face_emerald_moonveil_halfmask',
    name: '翠环月丝刺绣半面纱',
    nameEn: 'Emeraldbough Embroidered Moon-Silk Half-Veil',
    lore: '以翠环古林月光蚕丝织就的轻盈半面纱，鼻梁处托以秘银白玉叶脉细架，既可滤去迷宫孢粉瘴雾，又添林间雅士的清逸风致。',
    slot: 'face_accessory',
    shellLayer: 1,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['emeraldbough_weaver', 'brocade_silk_couture_atelier'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_moonwell_mist_jade',
    defaultSecondaryDyeId: 'dye_silverleaf_celadon',
    defaultPrimaryHex: 0x9ec4b5,
    defaultSecondaryHex: 0x4f7a65,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'emerald_bough', 'elven', 'moonveil', 'halfmask'],
    voxelSizeMeters: 0.018,
    sculptFn: sculptMoonveilHalfmask,
  },
  {
    id: 'c2_ward_face_ironthorn_windproof_goggles',
    name: '霜脊琥珀防风雪护目镜',
    nameEn: 'Frostspine Amber Windproof Snow Goggles',
    lore: '铁荆边疆与北境霜脊巡山斥候标配的黑铁铆皮防风护目镜，内衬细密雪狐绒边，双层琥珀色矿晶镜片可抵御冰原暴雪炫光。',
    slot: 'face_accessory',
    shellLayer: 3,
    polityId: 'marches_ironthorn',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'adventurer_guild_shop'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_ironthorn_ash_leather',
    defaultSecondaryDyeId: 'dye_frost_wolf_fur_grey',
    defaultPrimaryHex: 0x3f434a,
    defaultSecondaryHex: 0xb8b4aa,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head'],
    incompatibleTags: ['full_face_iron_visor'],
    tags: ['wardrobe', 'face_accessory', 'ironthorn', 'goggles', 'frostspine', 'windproof'],
    voxelSizeMeters: 0.018,
    sculptFn: sculptWindproofGoggles,
  },

  {
    id: 'c2_ward_upper_morningstar_brocade_doublet',
    name: '晨星织金天鹅绒立领礼服',
    nameEn: 'Morningstar Gold-Brocade Velvet Standing-Collar Doublet',
    lore: '圣冠王都贵族与荣誉骑士出席宫廷盛典的织金天鹅绒双排扣立领礼服，肩袖采用饱满衬垫剪裁，前胸镶嵌金线绶纹与王冠铜扣。',
    slot: 'upper_outfit',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_auction_hall'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_sunspire_velvet_navy',
    defaultSecondaryDyeId: 'dye_morningstar_brocade_gold',
    defaultPrimaryHex: 0x233b6e,
    defaultSecondaryHex: 0xc99c42,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'sunspire', 'cavalier', 'doublet', 'court_attire'],
    voxelSizeMeters: 0.025,
    sculptFn: sculptBrocadeDoublet,
  },
  {
    id: 'c2_ward_upper_emeraldbough_leafvein_tunic',
    name: '翠环叶脉银丝束腰长衫',
    nameEn: 'Emeraldbough Leaf-Vein Silver-Thread Cinched Tunic',
    lore: '翠环古树王庭游侠与咏者常穿的交领斜襟叶脉长衫，肩覆层叠新叶护肩，腰束银丝白玉扣带，下摆开衩令林间腾跃轻若无物。',
    slot: 'upper_outfit',
    shellLayer: 2,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['emeraldbough_weaver', 'conservatory_herbarium_merchant'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_emerald_bough_moss_green',
    defaultSecondaryDyeId: 'dye_moonlight_champagne_silk',
    defaultPrimaryHex: 0x355e47,
    defaultSecondaryHex: 0xc9d4b4,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    tags: ['wardrobe', 'upper_outfit', 'emerald_bough', 'elven', 'tunic', 'leafvein'],
    voxelSizeMeters: 0.025,
    sculptFn: sculptLeafveinTunic,
  },
  {
    id: 'c2_ward_upper_copperanvil_riveted_forgecoat',
    name: '铜砧耐火金铆宗师皮短袍',
    nameEn: 'Copperanvil Fireproof Brass-Riveted Master Forgecoat',
    lore: '铜砧矮人铸炉宗师亲手鞣制的厚岩蜥耐火皮短袍，胸前叠覆防飞溅重革护裙并钉满锻铜铆钉，穿戴入炉堡倍受铁卫尊崇。',
    slot: 'upper_outfit',
    shellLayer: 3,
    polityId: 'commonwealth_copperanvil',
    collectionId: 'copperanvil_dwarven',
    acquisitionChannels: ['copperanvil_blast_mint_armory', 'guild_master_smith'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_copperanvil_slag_umber',
    defaultSecondaryDyeId: 'dye_cinnabar_hearth_russet',
    defaultPrimaryHex: 0x4f3a2c,
    defaultSecondaryHex: 0x7d4530,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['delicate_court_lace_overmantle'],
    tags: ['wardrobe', 'upper_outfit', 'copperanvil', 'dwarven', 'apron', 'forgecoat'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptRivetedForgecoat,
  },

  {
    id: 'c2_ward_lower_morningstar_pleated_breeches',
    name: '晨星宫廷暗纹修身马裤',
    nameEn: 'Morningstar Damask-Pleated Tailored Court Breeches',
    lore: '搭配晨星立领礼服与翻口骑士长靴的高腰暗纹修身马裤，大腿外侧嵌有织金滚边裤线，膝下收口处配纯银方扣。',
    slot: 'lower_outfit',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_coaching_tailor'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_crowncrag_charcoal_wool',
    defaultSecondaryDyeId: 'dye_morningstar_gold_piping',
    defaultPrimaryHex: 0x353b47,
    defaultSecondaryHex: 0xc29a48,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'sunspire', 'cavalier', 'breeches', 'morningstar'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptPleatedBreeches,
  },
  {
    id: 'c2_ward_lower_astral_layered_astrologer_skirt',
    name: '星陨星图叠褶礼仪长裙',
    nameEn: 'Starfall Star-Chart Layered Ceremonial Astrologer Skirt',
    lore: '星陨学园高阶司星学者与秘术师穿着的三叠A字礼仪长裙，正前垂落绣有黄道星轨图的织锦绶帘，行走间裙褶如夜空涟漪。',
    slot: 'lower_outfit',
    shellLayer: 2,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['astral_orrery_spire', 'brocade_silk_couture_atelier'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_starfall_nocturne_blue',
    defaultSecondaryDyeId: 'dye_astrolabe_gilt_cream',
    defaultPrimaryHex: 0x2a3356,
    defaultSecondaryHex: 0xd6c087,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['mounted_heavy_barding_saddle'],
    tags: ['wardrobe', 'lower_outfit', 'starfall', 'astral', 'scholar', 'astrologer_skirt'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptAstrologerSkirt,
  },
  {
    id: 'c2_ward_lower_steppe_embroidered_riding_trousers',
    name: '金帐云纹鹿皮骑射宽松裤',
    nameEn: 'Golden-Tent Cloud-Embroidered Deerskin Riding Trousers',
    lore: '苍风敕勒草原怯薛骑手远征穿用的柔韧鹿皮骑射宽松裤，裤侧绣有苍狼卷云彩纹，膝内侧加缝耐磨鞍革，裤脚收束青铜环绑腿。',
    slot: 'lower_outfit',
    shellLayer: 2,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['royal_coaching_exchange_merchant', 'steppe_caravan_trader'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_steppe_tanned_buckskin',
    defaultSecondaryDyeId: 'dye_khanate_turquoise_embroidery',
    defaultPrimaryHex: 0x8a6846,
    defaultSecondaryHex: 0x3b7a75,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: ['full_plate_greaves_cuisses'],
    tags: ['wardrobe', 'lower_outfit', 'chile', 'steppe', 'nomad', 'riding_trousers'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptSteppeRidingTrousers,
  },

  {
    id: 'c2_ward_shoe_morningstar_buckled_cavalier_boots',
    name: '晨星银扣翻口骑士长靴',
    nameEn: 'Morningstar Silver-Buckled Cuffed Cavalier Boots',
    lore: '选用上等小牛皮定型的王冠近卫翻口高筒骑士靴，脚背束有防滑护带与纯银双搭扣，靴跟嵌有清脆响亮的骑士银马刺。',
    slot: 'footwear_shoes',
    shellLayer: 2,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_coaching_stables'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_saddle_cordovan_brown',
    defaultSecondaryDyeId: 'dye_cavalier_buff_suede',
    defaultPrimaryHex: 0x452e22,
    defaultSecondaryHex: 0x9e7d56,
    bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: [],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    tags: ['wardrobe', 'footwear_shoes', 'sunspire', 'cavalier', 'boots', 'morningstar'],
    voxelSizeMeters: 0.023,
    sculptFn: sculptCavalierBoots,
  },
  {
    id: 'c2_ward_shoe_emeraldbough_vine_soft_boots',
    name: '翠环藤纹软底踏叶轻靴',
    nameEn: 'Emeraldbough Vine-Laced Soft-Soled Forest Boots',
    lore: '贴合足踝的第一壳层精灵鹿绒软底轻靴，靴尖微翘如春芽，正面交错缠绕柔韧青藤编绳与银露扣眼，踏过枯枝落叶悄无声息。',
    slot: 'footwear_shoes',
    shellLayer: 1,
    polityId: 'concord_emerald_bough',
    collectionId: 'emerald_bough_elven',
    acquisitionChannels: ['emeraldbough_weaver', 'adventurer_guild_ranger_quartermaster'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_forest_fern_olive',
    defaultSecondaryDyeId: 'dye_vine_gold_ochre',
    defaultPrimaryHex: 0x3b543c,
    defaultSecondaryHex: 0x8fa876,
    bodyMask: ['FOOT_L', 'FOOT_R'],
    preserveMask: ['SHIN_L', 'SHIN_R'],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['sabatons_heavy_iron'],
    tags: ['wardrobe', 'footwear_shoes', 'emerald_bough', 'elven', 'soft_boots', 'stealth'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptVineSoftBoots,
  },
  {
    id: 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots',
    name: '铁荆狼毛翻边防滑厚雪靴',
    nameEn: 'Ironthorn Wolf-Fur Cuffed Crampon Snowboots',
    lore: '专为铁荆北境冰川与地下第五生态冰晶层打造的三层加厚防寒雪靴，靴口翻裹蓬松灰狼毛皮，靴底锻接防滑黑铁冰爪齿。',
    slot: 'footwear_shoes',
    shellLayer: 3,
    polityId: 'marches_ironthorn',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['ironthorn_bastion_quartermaster', 'steppe_caravan_trader'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_seal_grease_charcoal',
    defaultSecondaryDyeId: 'dye_timber_wolf_ash_fur',
    defaultPrimaryHex: 0x3b3835,
    defaultSecondaryHex: 0xc2bdb2,
    bodyMask: ['FOOT_L', 'FOOT_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: [],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    incompatibleTags: ['court_silk_hose_slippers'],
    tags: ['wardrobe', 'footwear_shoes', 'ironthorn', 'chile', 'snowboots', 'fur_cuffed'],
    voxelSizeMeters: 0.024,
    sculptFn: sculptFurSnowboots,
  },

  {
    id: 'c2_ward_cloak_morningstar_heraldic_halfcape',
    name: '晨星金狮纹章斜披肩斗篷',
    nameEn: 'Morningstar Golden-Lion Heraldic Cavalier Half-Cape',
    lore: '斜搭于左肩以方便右手拔剑出鞘的王室剑士半身斗篷，外层第4壳层留有充足防穿模间隙，肩头以浮雕金狮圆章与绶绳固定。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['morningstar_stepped_vault_auction_hall', 'brocade_silk_couture_atelier'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_sunspire_crimson_velvet',
    defaultSecondaryDyeId: 'dye_heraldic_lion_gold',
    defaultPrimaryHex: 0x7d2929,
    defaultSecondaryHex: 0xd1a447,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST', 'UPPER_ARM_R'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'sunspire', 'cavalier', 'halfcape', 'morningstar'],
    voxelSizeMeters: 0.025,
    sculptFn: sculptHeraldicHalfcape,
  },
  {
    id: 'c2_ward_cloak_astral_nebula_mantle',
    name: '星陨暗靛金星轨拖尾披风',
    nameEn: 'Starfall Dark-Indigo Star-Track Swallowtail Mantle',
    lore: '星陨断崖观星台大司星官披挂的高领燕尾拖尾披风，暗靛绒面沿脊线嵌有秘银星辰节点与织金子午线，领口配双新月银扣。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    polityId: 'neutral_astral_monastic_order',
    collectionId: 'starfall_academy',
    acquisitionChannels: ['astral_orrery_spire', 'morningstar_stepped_vault_auction_hall'],
    guildRank: 'B',
    defaultPrimaryDyeId: 'dye_nebula_abyss_indigo',
    defaultSecondaryDyeId: 'dye_meridian_starlight_gold',
    defaultPrimaryHex: 0x1f2747,
    defaultSecondaryHex: 0xd9b863,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'starfall', 'astral', 'scholar', 'nebula_mantle'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptNebulaMantle,
  },
  {
    id: 'c2_ward_cloak_greyharbor_storm_oilskin_cape',
    name: '南洋防浪油布航海披风',
    nameEn: 'Southsea Stormproof Double-Caped Oilskin Sea Cloak',
    lore: '南洋白鸥领航员搏击狂风巨浪的双层桐油帆布航海披风，上覆宽大导雨护肩短披与卷边风帽，胸前锁有抗风黄铜横链扣。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    polityId: 'kingdom_greyharbor_south',
    collectionId: 'whitegull_maritime',
    acquisitionChannels: ['greyharbor_gantry_drydock_quartermaster', 'coastal_port_tailor'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_oilskin_slate_teal',
    defaultSecondaryDyeId: 'dye_beeswax_canvas_ochre',
    defaultPrimaryHex: 0x2c4a54,
    defaultSecondaryHex: 0x9c7c49,
    bodyMask: ['BACK', 'NECK'],
    preserveMask: ['CHEST'],
    requiredBones: ['neck', 'chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['oversized_expedition_rucksack'],
    tags: ['wardrobe', 'cloak_backpiece', 'whitegull', 'maritime', 'captain', 'oilskin_cape'],
    voxelSizeMeters: 0.026,
    sculptFn: sculptStormOilskinCape,
  },

  {
    id: 'c2_ward_waist_morningstar_signet_rapier_sash',
    name: '晨星绶带金印章腰封',
    nameEn: 'Morningstar Ceremonial Rapier Sash and Gold Signet Girdle',
    lore: '束于宫廷礼服外侧的第3壳层宽幅丝绸褶裥腰封，左胯配斜挂细剑皮套与垂穗丝带，右前悬一枚火漆金印章勋牌。',
    slot: 'waist_ornament',
    shellLayer: 3,
    polityId: 'kingdom_morningstar',
    collectionId: 'sunspire_royal_court',
    acquisitionChannels: ['brocade_silk_couture_atelier', 'royal_herald_chancery'],
    guildRank: 'D',
    defaultPrimaryDyeId: 'dye_royal_sash_burgundy',
    defaultSecondaryDyeId: 'dye_scabbard_chestnut_leather',
    defaultPrimaryHex: 0x7a2834,
    defaultSecondaryHex: 0x5c3d28,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'sunspire', 'cavalier', 'sash', 'morningstar'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptSignetRapierSash,
  },
  {
    id: 'c2_ward_waist_mistfen_apothecary_vial_girdle',
    name: '雾沼百草琉璃药瓶皮腰带',
    nameEn: 'Mistfen Apothecary Crystal-Vial and Herb-Pouch Girdle',
    lore: '迷雾草泽药巫与随队炼金师常用的防潮编织皮腰带，左前排挂三支铜塞厚壁翠琉璃试剂瓶，右侧垂挂防水艾草药囊。',
    slot: 'waist_ornament',
    shellLayer: 3,
    polityId: 'neutral_mistfen_apothecary_coven',
    collectionId: 'commoner_artisan_wayfarer',
    acquisitionChannels: ['emeraldbough_conservatory_herbarium', 'mistfen_apothecary_trader'],
    guildRank: 'E',
    defaultPrimaryDyeId: 'dye_bog_oak_bark_brown',
    defaultSecondaryDyeId: 'dye_dried_sage_moss',
    defaultPrimaryHex: 0x4d3b2c,
    defaultSecondaryHex: 0x5c6e52,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'apothecary', 'herbal', 'vial_girdle', 'mistfen'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptApothecaryVialGirdle,
  },
  {
    id: 'c2_ward_waist_steppe_jade_falcon_belt',
    name: '金帐白玉海东青牌蹀躞带',
    nameEn: 'Golden-Tent White-Jade Gyrfalcon Plaque Diexie Belt',
    lore: '敕勒金帐王庭赐予神射手的七事蹀躞皮带，周圈镶嵌透雕海东青白玉带銙与金日隼主扣，双胯垂下悬挂弓囊火镰的革制蹀躞小带。',
    slot: 'waist_ornament',
    shellLayer: 3,
    polityId: 'neutral_steppe_nomad_khanate',
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: ['steppe_khanate_envoy', 'morningstar_stepped_vault_auction_hall'],
    guildRank: 'C',
    defaultPrimaryDyeId: 'dye_steppe_oxblood_saddle',
    defaultSecondaryDyeId: 'dye_golden_tent_ochre',
    defaultPrimaryHex: 0x5e2c24,
    defaultSecondaryHex: 0xb8863e,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    tags: ['wardrobe', 'waist_ornament', 'chile', 'steppe', 'nomad', 'jade_falcon_belt'],
    voxelSizeMeters: 0.022,
    sculptFn: sculptJadeFalconBelt,
  },
];

const GARMENT_SPECS = [...C2_GARMENT_SPECS, ...C5_ADVENTURER_GARMENT_SPECS];

function createWardrobeEntryDescriptor(spec) {
  const shellOffsetMeters = resolveSpecShellOffset(spec);
  const measured = getMeasuredGarmentMetrics(spec);
  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = shellOffsetMeters;
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 145 : 34,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['wardrobe_fabric_matte_shared']),
    secondaryMaterialIds: Object.freeze(['wardrobe_fabric_matte_shared']),
    fixedMaterialIds: Object.freeze(['wardrobe_hardware_metal_shared']),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: spec.collectionId,
    acquisitionChannels: Object.freeze([...spec.acquisitionChannels]),
    iconRecipe,
  });

  const bounds = measured.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pickup`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `garment_${spec.slot}`,
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 84,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: 4200,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys: WARDROBE_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: measured.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: 11,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未整烫的${spec.name.slice(-4)}`,
        maskedLoreZh: '封存于樟木衣匣中的精工服饰，经裁缝庄或公会鉴定即可辨明产地纹章与染色织法。',
        apparentRarity: 'uncommon',
        disguisedStats: { shellLayer: spec.shellLayer, slot: spec.slot },
        suspiciousAuraHintZh: '针脚细密考究，五金扣件泛着名家印记光泽',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.guildRank === 'B' || spec.guildRank === 'C' ? 'rare' : 'uncommon',
        trueStats: {
          slot: spec.slot,
          shellLayer: spec.shellLayer,
          shellOffsetMeters,
          polityId: spec.polityId,
          collectionId: spec.collectionId,
        },
        passivePowers: [`polity_etiquette_${spec.polityId}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildGarmentVisualHandle(spec, grid, ctx);
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    garmentMeta,
    createInstance,
    buildVisual,
  });
}

export const WARDROBE_GARMENT_ENTRIES = Object.freeze(
  GARMENT_SPECS.map((spec) => createWardrobeEntryDescriptor(spec))
);

if (DESCRIPTOR_METRICS_BY_ID.size !== WARDROBE_GARMENT_ENTRIES.length) {
  const knownIds = new Set(WARDROBE_GARMENT_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${WARDROBE_GARMENT_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}
