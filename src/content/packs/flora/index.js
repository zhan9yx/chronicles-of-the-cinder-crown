/**
 * @file src/content/packs/flora/index.js
 * Track C Carbon Subagent C1-02 / C5-09 / R1-02 (`flora`): `pack_c1_flora_instanced_botany`.
 *
 * Exports 28 V2/V3 sculpted single-draw-call instanced micro-voxel botanical, fungal,
 * mineral-crystal, woodland-relic, aquatic, pergola, and agricultural assets
 * (16 C1 canonical + 12 C5 seasonal canopy & woodland/waterside/rural micro-flora)
 * strictly conforming to AssetPackContract (contractVersion = 1) and VoxelCraftKernel V2/V3.
 */

import { upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { CHERRY_ORIGIN_Y, cherry } from './cherry.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { upgradeC1FloraPart1Entry } from './mastercraftPart1.js';
import { upgradeC1FloraPart2Entry } from './mastercraftPart2.js';
import { BiomeAndLandformBase } from '../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  FLORA_SHARED_MATERIAL_KEY,
  buildInstancedMatrixTemplate,
  buildLazyFloraVisualHandle,
  stampFloraBoxesIntoPainter,
} from './voxelFloraMesher.js';
import {
  FLORA_SCULPT_SPECS,
  buildFloraStampBoxes,
  clearFloraBaselineCache,
} from './floraSculpts.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _w7Flr0 from './standalone/w7_flora_c1_flora_cinnabar_ember_crystal_node.js';
import * as _w7Flr1 from './standalone/w7_flora_c1_flora_mithril_quartz_crystal_spire.js';
import * as _w7Flr2 from './standalone/w7_flora_c1_flora_summer_canopy_white_oak.js';
import * as _w7Flr3 from './standalone/w7_flora_c1_flora_winter_snowladen_larch.js';
import * as _w7Flr4 from './standalone/w7_flora_c5_flr_autumn_crimson_maple_tree.js';
import * as _w7Flr5 from './standalone/w7_flora_c5_flr_golden_ginkgo_fan_canopy.js';
import * as _w7Flr6 from './standalone/w7_flora_c5_flr_spring_blossom_cherry_tree.js';

const PACK_ID = 'pack_c1_flora_instanced_botany';
const CHERRY_SPAN = [143, 145, 132];
const EXPECTED_DECLARED_DRAW_CALLS = 1;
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

function freezeMeasuredBounds(raw, id, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid bounds "${label}" for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, DESCRIPTOR_METRICS_BOUNDS_KEYS, label);
  const min = freezeMeasuredVec3(readOwnMetricsData(raw, 'min', `${label}.min`), `${label}.min`);
  const max = freezeMeasuredVec3(readOwnMetricsData(raw, 'max', `${label}.max`), `${label}.max`);
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
  return Object.freeze({ min, max });
}

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Invalid integer "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return val === 0 ? 0 : val;
}

function readLodMetrics(metrics, key, id, rowPath, requirePositiveVertices) {
  const label = `${rowPath}.metrics.${key}`;
  const lod = readOwnMetricsData(metrics, key, label);
  if (!isPlainMetricsObject(lod)) {
    throw new TypeError(`Invalid LOD payload "${label}" for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(lod, null, label);
  const bounds = freezeMeasuredBounds(readOwnMetricsData(lod, 'bounds', `${label}.bounds`), id, `${label}.bounds`);
  const buildHash = readOwnMetricsData(lod, 'buildHash', `${label}.buildHash`);
  if (typeof buildHash !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(buildHash)) {
    throw new TypeError(`Invalid buildHash at "${label}.buildHash" in ${PACK_ID} descriptorMetrics.json`);
  }
  const vertexCount = readNonNegativeMetricsInt(lod, 'vertexCount', `${label}.vertexCount`);
  if (requirePositiveVertices && vertexCount <= 0) {
    throw new RangeError(`Expected positive vertexCount at "${label}.vertexCount" in ${PACK_ID} descriptorMetrics.json`);
  }
  return Object.freeze({ bounds, buildHash, vertexCount });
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
  if (Object.getOwnPropertySymbols(rows).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "$.rows" of ${PACK_ID} descriptorMetrics.json`);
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
    const bounds = freezeMeasuredBounds(
      readOwnMetricsData(metrics, 'bounds', `${rowPath}.metrics.bounds`),
      id,
      `${rowPath}.metrics.bounds`
    );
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
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const lod0 = readLodMetrics(metrics, 'lod0', id, rowPath, true);
    readLodMetrics(metrics, 'lod1', id, rowPath, false);
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (
        Math.abs(bounds.min[axis] - lod0.bounds.min[axis]) > DESCRIPTOR_METRICS_VOXEL_EPSILON ||
        Math.abs(bounds.max[axis] - lod0.bounds.max[axis]) > DESCRIPTOR_METRICS_VOXEL_EPSILON
      ) {
        throw new Error(
          `Mismatched bounds vs lod0.bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`
        );
      }
    }
    metricsById.set(
      id,
      Object.freeze({
        bounds,
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
        lod0VertexCount: lod0.vertexCount,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);
const _stampBoxesCache = new Map();
const _activeLoadRecords = new Set();
let _loadScopeSeq = 0;

function getMeasuredFloraMetrics(spec, floraBudgetCap) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  if (!Object.is(measured.bounds.min.y, 0)) {
    throw new Error(
      `descriptorMetrics.json bounds.min.y must be 0 for "${spec.id}": got ${measured.bounds.min.y}`
    );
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
  const expectedDeclaredVertices = Math.min(measured.lod0VertexCount, floraBudgetCap.maxVertices);
  if (measured.declaredVertices <= 0 || measured.declaredVertices !== expectedDeclaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${expectedDeclaredVertices}`
    );
  }
  if (measured.declaredPrimitives !== spec.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${spec.declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
    );
  }
  return measured;
}

function getStampBoxesForSpec(spec, bounds) {
  let boxes = _stampBoxesCache.get(spec.id);
  if (!boxes) {
    boxes = buildFloraStampBoxes(spec, bounds);
    _stampBoxesCache.set(spec.id, boxes);
  }
  return boxes;
}

export const NINE_POLITY_IDS = Object.freeze([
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

function createFloraBiomeInstance(entry, spec) {
  const bp = spec.biomeProfile;
  const instance = new BiomeAndLandformBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    tags: entry.tags,
    icon: entry.iconRecipe.recipeId,
    biomeKey: bp.biomeKey,
    elevationRange: [...bp.elevationRange],
    moistureRange: [...bp.moistureRange],
    temperatureRange: [...bp.temperatureRange],
    topTurfPalette: [...bp.topTurfPalette],
    subSoilPalette: [...bp.subSoilPalette],
    cliffStrataPalette: [...bp.cliffStrataPalette],
    weatherPreference: bp.weatherPreference,
    ambientMood: bp.ambientMood,
    floraTypes: [entry.id, ...(bp.companionFloraIds || [])],
    sampleElevationFn(wx, wz, noiseFn) {
      const n =
        typeof noiseFn === 'function'
          ? Number(noiseFn(wx * 0.08, wz * 0.08)) || 0
          : Math.sin(wx * 0.17) * Math.cos(wz * 0.19);
      const amp = spec.floraGroup === 'seasonal_tree' ? 0.18 : 0.06;
      return Math.round(n * amp * 1e4) / 1e4;
    },
    stampWonderFn(painter, wx, wy, wz, _variantSeed = 0) {
      return stampFloraBoxesIntoPainter(
        painter,
        getStampBoxesForSpec(spec, entry.bounds),
        wx,
        wy,
        wz
      );
    },
  });

  instance.assetId = entry.id;
  instance.floraGroup = spec.floraGroup;
  instance.voxelSizeMeters = spec.voxelSizeMeters;
  instance.sampleColonyScatter = (variantSeed = 0) =>
    buildInstancedMatrixTemplate(spec.scatter, variantSeed);

  return instance;
}

function createFloraEntryDescriptor(spec) {
  const floraBudgetCap = ASSET_BUDGETS.flora;
  const measured = getMeasuredFloraMetrics(spec, floraBudgetCap);
  const bounds = measured.bounds;
  const declaredVertices = measured.declaredVertices;

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: spec.colliderSpec.layerMask,
    isTrigger: spec.colliderSpec.isTrigger,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: spec.colliderSpec.tag,
    bounds: Object.freeze({
      min: Object.freeze({ ...spec.colliderSpec.bounds.min }),
      max: Object.freeze({ ...spec.colliderSpec.bounds.max }),
    }),
  });

  const budget = Object.freeze({
    category: 'flora',
    geometryMode: 'instanced_micro_voxel',
    maxPrimitives: floraBudgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: floraBudgetCap.maxVertices,
    declaredVertices,
    maxDrawCalls: floraBudgetCap.maxDrawCalls,
    declaredDrawCalls: EXPECTED_DECLARED_DRAW_CALLS,
    sharedMaterialKeys: Object.freeze([FLORA_SHARED_MATERIAL_KEY]),
    instanced: true,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'flora',
    domain: 'flora',
    baseClass: 'BiomeAndLandformBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    createInstance() {
      return createFloraBiomeInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildLazyFloraVisualHandle(entry, spec, ctx);
    },
  };

  return Object.freeze(entry);
}

const FLORA_ENTRIES = Object.freeze(FLORA_SCULPT_SPECS.map(createFloraEntryDescriptor).map(masterEntry));

if (DESCRIPTOR_METRICS_BY_ID.size !== FLORA_ENTRIES.length) {
  const knownIds = new Set(FLORA_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${FLORA_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'flora',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['BiomeAndLandformBase']),
  lazyLoadable: true,
  entries: FLORA_ENTRIES,
  async load(scope = null) {
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(FLORA_ENTRIES.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    let loadedRecord = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      if (loadedRecord) {
        _activeLoadRecords.delete(loadedRecord);
      }
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!activeScope || !activeScope.disposed)) {
        stop();
      }
    };
    loadedRecord = Object.freeze({
      packId: PACK_ID,
      entries: FLORA_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
    _activeLoadRecords.add(loadedRecord);
    if (activeScope && !activeScope.disposed) {
      try {
        if (typeof activeScope.onDispose === 'function') {
          const cancel = activeScope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } else if (typeof activeScope.trackDisposable === 'function') {
          _loadScopeSeq += 1;
          const tracked = activeScope.trackDisposable(
            () => {
              cancelScope = null;
              dispose();
            },
            {
              id: `flora_pack_load_${_loadScopeSeq}`,
              kind: 'other',
              category: 'disposable',
            }
          );
          if (!disposed) {
            if (typeof tracked === 'function') {
              cancelScope = tracked;
            } else if (tracked && typeof tracked.release === 'function') {
              cancelScope = () => tracked.release();
            } else if (tracked && typeof tracked.dispose === 'function') {
              cancelScope = () => tracked.dispose();
            }
          }
        }
      } catch (err) {
        _activeLoadRecords.delete(loadedRecord);
        disposed = true;
        cancelScope = null;
        throw err;
      }
    }
    return loadedRecord;
  },
  registerInto(registry) {
    if (!registry || typeof registry.registerBiome !== 'function') {
      throw new TypeError('WorldContentRegistry with registerBiome() is required');
    }
    let count = 0;
    for (const entry of FLORA_ENTRIES) {
      registry.registerBiome(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {
    for (const rec of Array.from(_activeLoadRecords).reverse()) {
      try {
        rec.dispose();
      } catch {
        // Continue releasing remaining load records and caches.
      }
    }
    _activeLoadRecords.clear();
    _stampBoxesCache.clear();
    clearFloraBaselineCache();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_flora_cinnabar_ember_crystal_node: Object.freeze({ mod: _w7Flr0, vs: 0.045, span: Object.freeze([51, 64, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1475, y: 0, z: -1.08 }), max: Object.freeze({ x: 1.1475, y: 2.88, z: 1.08 }) }) }),
  c1_flora_mithril_quartz_crystal_spire: Object.freeze({ mod: _w7Flr1, vs: 0.045, span: Object.freeze([51, 65, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1475, y: 0, z: -1.08 }), max: Object.freeze({ x: 1.1475, y: 2.925, z: 1.08 }) }) }),
  c1_flora_summer_canopy_white_oak: Object.freeze({ mod: _w7Flr2, vs: 0.0625, span: Object.freeze([73, 82, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -2.2813, y: 0, z: -2.3125 }), max: Object.freeze({ x: 2.2813, y: 5.125, z: 2.3125 }) }) }),
  c1_flora_winter_snowladen_larch: Object.freeze({ mod: _w7Flr3, vs: 0.0625, span: Object.freeze([58, 94, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.8125, y: 0, z: -1.7813 }), max: Object.freeze({ x: 1.8125, y: 5.875, z: 1.7813 }) }) }),
  c5_flr_autumn_crimson_maple_tree: Object.freeze({ mod: _w7Flr4, vs: 0.05, span: Object.freeze([78, 83, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.95, y: 0, z: -1.8 }), max: Object.freeze({ x: 1.95, y: 4.15, z: 1.8 }) }) }),
  c5_flr_golden_ginkgo_fan_canopy: Object.freeze({ mod: _w7Flr5, vs: 0.05, span: Object.freeze([74, 84, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -1.85, y: 0, z: -1.675 }), max: Object.freeze({ x: 1.85, y: 4.2, z: 1.675 }) }) }),
  c5_flr_spring_blossom_cherry_tree: Object.freeze({ mod: _w7Flr6, vs: 0.05, span: Object.freeze([80, 82, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -2, y: 0, z: -1.7 }), max: Object.freeze({ x: 2, y: 4.1, z: 1.7 }) }) }),
});

export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c1_flora_spring_blossom_cherry_tree') {
    const vs = 0.04;
    const [w, h, d] = CHERRY_SPAN.map((n) => +(n * vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: CHERRY_ORIGIN_Y, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + CHERRY_ORIGIN_Y).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    return upgrade(entry, cherry, vs, CHERRY_SPAN, {
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
    });
  }
  return upgradeC1FloraPart2Entry(upgradeC1FloraPart1Entry(entry));
}
