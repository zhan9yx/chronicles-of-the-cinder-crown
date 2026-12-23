/**
 * @file src/content/packs/flora/temperate_and_birch_forests/index.js
 * Wave 8 Track C Round C10 / R1-02: `pack_c10_temperate_and_birch_forests`.
 *
 * Exports 36 V2 sculpted multi-scale single-draw-call instanced micro-voxel temperate
 * broadleaf and whitebirch sylvan forest flora assets (12 tall canopy trees + 12 mid-story
 * shrubs & sapling thickets + 12 low anti-checkerboard forest-floor ferns, wildflowers &
 * mossy fallen logs) strictly conforming to AssetPackContract (contractVersion = 1).
 */

import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  FLORA_SHARED_MATERIAL_KEY,
  buildInstancedMatrixTemplate,
  buildLazyBirchFloraVisualHandle,
  makeMacroStampBoxesForSpec,
  stampFloraBoxesIntoPainter,
} from './birchForestMesher.js';
import { BIRCH_FOREST_FLORA_SPECS, NINE_POLITY_IDS } from './birchForestSpecs.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { upgradeBirchForestPart1Entry } from './mastercraftPart1.js';
import { upgradeBirchForestPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _w7Flr0 from './standalone/w7_flora_c10_bir_buttress_giant_whitebirch.js';
import * as _w7Flr1 from './standalone/w7_flora_c10_bir_crimson_five_lobe_maple.js';
import * as _w7Flr2 from './standalone/w7_flora_c10_bir_forest_floor_moss_boulder.js';
import * as _w7Flr3 from './standalone/w7_flora_c10_bir_fruited_wild_cherry_tree.js';
import * as _w7Flr4 from './standalone/w7_flora_c10_bir_fungi_rotting_wood_stump.js';
import * as _w7Flr5 from './standalone/w7_flora_c10_bir_golden_autumn_sugar_maple.js';
import * as _w7Flr6 from './standalone/w7_flora_c10_bir_ivy_wrapped_tree_stump.js';
import * as _w7Flr7 from './standalone/w7_flora_c10_bir_mossy_fallen_birch_log.js';
import * as _w7Flr8 from './standalone/w7_flora_c10_bir_mossy_old_beech_tree.js';
import * as _w7Flr9 from './standalone/w7_flora_c10_bir_tiered_canopy_ancient_oak.js';
import * as _w7Flr10 from './standalone/w7_flora_c10_bir_towering_silver_poplar.js';
import * as _w7Flr11 from './standalone/w7_flora_c10_bir_twin_trunk_silverbirch.js';
import * as _w7Flr12 from './standalone/w7_flora_c10_bir_verdant_tulip_poplar.js';
import * as _w7Flr13 from './standalone/w7_flora_c10_bir_vine_draped_ancient_elm.js';
import * as _w7Flr14 from './standalone/w7_flora_c10_bir_waterside_weeping_willow.js';
import * as _w7Flr15 from './standalone/w7_flora_c10_bir_whitebirch_sapling_thicket.js';
import * as _w7Flr16 from './standalone/w7_flora_c10_bir_woodedge_crooked_locust.js';
import * as _w7Flr17 from './standalone/w7_flora_c10_bir_leaf_litter_seedpod_mat.js';
import * as _w7Flr18 from './standalone/w7_flora_c10_bir_marigold_dandelion_tuft.js';
import * as _w7Flr19 from './standalone/w7_flora_c10_bir_mottled_saxifrage_rosette.js';
import * as _w7Flr20 from './standalone/w7_flora_c10_bir_bluebell_meadow_tuft.js';
import * as _w7Flr21 from './standalone/w7_flora_c10_bir_broadleaf_wood_fern_clump.js';
import * as _w7Flr22 from './standalone/w7_flora_c10_bir_creekbank_sweetflag_clump.js';
import * as _w7Flr23 from './standalone/w7_flora_c10_bir_fiddlehead_plume_fern.js';
import * as _w7Flr24 from './standalone/w7_flora_c10_bir_purple_elderberry_thicket.js';
import * as _w7Flr25 from './standalone/w7_flora_c10_bir_red_twig_dogwood_shrub.js';
import * as _w7Flr26 from './standalone/w7_flora_c10_bir_viburnum_white_bloom_shrub.js';
import * as _w7Flr27 from './standalone/w7_flora_c10_bir_woodshade_honeysuckle_bush.js';

export const PACK_ID = 'pack_c10_temperate_and_birch_forests';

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

function readMetricsInt(obj, key, label, minValue = 0) {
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
      if (min[axis] === max[axis]) {
        throw new RangeError(`Degenerate bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
      }
    }
    const declaredVertices = readMetricsInt(metrics, 'declaredVertices', `${rowPath}.metrics.declaredVertices`, 1);
    const declaredPrimitives = readMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`,
      1
    );
    const declaredDrawCalls = readMetricsInt(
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
    let lod0VertexCount = null;
    if (Object.prototype.hasOwnProperty.call(metrics, 'lod0')) {
      const lod0 = readOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`);
      if (!isPlainMetricsObject(lod0)) {
        throw new TypeError(`Invalid lod0 payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
      }
      assertCleanMetricsKeys(lod0, null, `${rowPath}.metrics.lod0`);
      lod0VertexCount = readMetricsInt(lod0, 'vertexCount', `${rowPath}.metrics.lod0.vertexCount`, 1);
    }
    metricsById.set(
      id,
      Object.freeze({
        bounds: Object.freeze({ min, max }),
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
        lod0VertexCount,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);
const STAMP_BOXES_CACHE = new Map();
let _loadScopeSeq = 0;

function getMeasuredFloraMetrics(spec, floraBudgetCap) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  if (measured.bounds.min.y !== 0) {
    throw new Error(
      `descriptorMetrics.json bounds.min.y mismatch for "${spec.id}": stored=${measured.bounds.min.y}, expected=0`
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
  if (measured.declaredVertices > floraBudgetCap.maxVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices exceeds budget for "${spec.id}": stored=${measured.declaredVertices}, max=${floraBudgetCap.maxVertices}`
    );
  }
  if (measured.lod0VertexCount !== null) {
    const expectedDeclaredVertices = Math.min(measured.lod0VertexCount, floraBudgetCap.maxVertices);
    if (measured.declaredVertices !== expectedDeclaredVertices) {
      throw new Error(
        `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${expectedDeclaredVertices}`
      );
    }
  }
  return measured;
}

const DISCOVERY_BIOME_TAGS = Object.freeze(['temperate_forest', 'whitebirch_sylvan_woods']);
const DISCOVERY_CLIMATE_TAGS = Object.freeze(['temperate_humid']);
const DISCOVERY_CULTURE_TAGS = Object.freeze(['polity_emeraldbough', 'polity_morningstar']);

const SOLID_COLLIDER_STRATA = new Set(['tall_canopy_tree']);
const SOLID_GROUND_STYLES = new Set(['fallen_log_moss']);
const SOLID_SHRUB_STYLES = new Set(['ivy_stump']);

function round3(n) {
  const r = Math.round(n * 1000) / 1000;
  return r === 0 ? 0 : r;
}

function createColliderForSpec(spec, bounds) {
  const isSolid =
    SOLID_COLLIDER_STRATA.has(spec.floraStratum) ||
    SOLID_SHRUB_STYLES.has(spec.shrubStyle) ||
    SOLID_GROUND_STYLES.has(spec.groundStyle);

  let colBounds;
  if (spec.floraStratum === 'tall_canopy_tree') {
    const trunkHalf = round3(Math.max(0.32, spec.voxelSizeMeters * 3.2));
    const trunkTop = round3(Math.min(bounds.max.y * 0.52, 6.2));
    colBounds = {
      min: { x: -trunkHalf, y: 0, z: -trunkHalf },
      max: { x: trunkHalf, y: trunkTop, z: trunkHalf },
    };
  } else {
    colBounds = {
      min: {
        x: round3(bounds.min.x * 0.72),
        y: 0,
        z: round3(bounds.min.z * 0.72),
      },
      max: {
        x: round3(bounds.max.x * 0.72),
        y: round3(bounds.max.y * 0.85),
        z: round3(bounds.max.z * 0.72),
      },
    };
  }

  return Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: isSolid ? 1 : 4,
    isTrigger: !isSolid,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: isSolid ? 'flora_trunk_solid' : 'flora_foliage_sway',
    bounds: Object.freeze({
      min: Object.freeze(colBounds.min),
      max: Object.freeze(colBounds.max),
    }),
  });
}

function createBirchFloraBiomeInstance(entry, spec, getStampBoxes) {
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
    floraTypes: [entry.id],
    sampleElevationFn(wx, wz, noiseFn) {
      const n =
        typeof noiseFn === 'function'
          ? Number(noiseFn(wx * 0.075, wz * 0.075)) || 0
          : Math.sin(wx * 0.16) * Math.cos(wz * 0.18);
      const amp =
        spec.floraStratum === 'tall_canopy_tree'
          ? 0.2
          : spec.floraStratum === 'midstory_shrub'
            ? 0.09
            : 0.04;
      return Math.round(n * amp * 1e4) / 1e4;
    },
    stampWonderFn(painter, wx, wy, wz, _variantSeed = 0) {
      return stampFloraBoxesIntoPainter(painter, getStampBoxes(), wx, wy, wz);
    },
  });

  instance.assetId = entry.id;
  instance.floraStratum = spec.floraStratum;
  instance.voxelSizeMeters = spec.voxelSizeMeters;
  instance.sampleColonyScatter = (variantSeed = 0) =>
    buildInstancedMatrixTemplate(spec.scatter, variantSeed);

  return instance;
}

function createBirchFloraEntryDescriptor(spec) {
  const floraBudgetCap = ASSET_BUDGETS.flora;
  const measured = getMeasuredFloraMetrics(spec, floraBudgetCap);
  const bounds = measured.bounds;
  const declaredVertices = measured.declaredVertices;

  function getStampBoxes() {
    let cached = STAMP_BOXES_CACHE.get(spec.id);
    if (!cached) {
      cached = makeMacroStampBoxesForSpec(bounds, spec.palette, spec.declaredPrimitives);
      STAMP_BOXES_CACHE.set(spec.id, cached);
    }
    return cached;
  }

  const i18nKey = `pack.c10.flora.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.flora.${spec.id}.lore`;

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const collider = createColliderForSpec(spec, bounds);

  const budget = Object.freeze({
    category: 'flora',
    geometryMode: 'instanced_micro_voxel',
    maxPrimitives: floraBudgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: floraBudgetCap.maxVertices,
    declaredVertices,
    maxDrawCalls: floraBudgetCap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: Object.freeze([FLORA_SHARED_MATERIAL_KEY]),
    instanced: true,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `sig_v1_${spec.id}`,
    biomeTags: DISCOVERY_BIOME_TAGS,
    climateTags: DISCOVERY_CLIMATE_TAGS,
    cultureTags: DISCOVERY_CULTURE_TAGS,
    hubAnchorTag: 'capital_emeraldbough_whitebirch',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'flora',
    domain: 'flora',
    baseClass: 'BiomeAndLandformBase',
    floraStratum: spec.floraStratum,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ ...bounds.min }),
      max: Object.freeze({ ...bounds.max }),
    }),
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance() {
      return createBirchFloraBiomeInstance(entry, spec, getStampBoxes);
    },
    buildVisual(ctx = {}) {
      return buildLazyBirchFloraVisualHandle(entry, spec, ctx);
    },
  };

  return Object.freeze(entry);
}

export const BIRCH_FOREST_FLORA_ENTRIES = Object.freeze(
  BIRCH_FOREST_FLORA_SPECS.map((spec) => upgradeBirchForestPart2Entry(upgradeBirchForestPart1Entry(createBirchFloraEntryDescriptor(spec))))
);

if (DESCRIPTOR_METRICS_BY_ID.size !== BIRCH_FOREST_FLORA_ENTRIES.length) {
  const knownIds = new Set(BIRCH_FOREST_FLORA_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${BIRCH_FOREST_FLORA_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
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
  entries: BIRCH_FOREST_FLORA_ENTRIES,
  async load(scope = null) {
    const instances = Object.freeze(
      BIRCH_FOREST_FLORA_ENTRIES.map((entry) => entry.createInstance())
    );
    const activeScope = scope && typeof scope === 'object' && !scope.disposed ? scope : null;
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!activeScope || !activeScope.disposed)) {
        stop();
      }
    };
    if (activeScope) {
      if (typeof activeScope.onDispose === 'function') {
        try {
          const cancel = activeScope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } catch (err) {
          disposed = true;
          throw err;
        }
      } else if (typeof activeScope.trackDisposable === 'function') {
        try {
          _loadScopeSeq += 1;
          const tracked = activeScope.trackDisposable(
            () => {
              cancelScope = null;
              dispose();
            },
            {
              id: `pack_load_${PACK_ID}_${_loadScopeSeq}`,
              kind: 'other',
              category: 'disposable',
            }
          );
          if (tracked && !disposed) {
            if (typeof tracked.release === 'function') {
              cancelScope = () => {
                if (!tracked.disposed) tracked.release();
              };
            } else if (typeof tracked.dispose === 'function') {
              cancelScope = () => {
                if (!tracked.disposed) tracked.dispose();
              };
            }
          }
        } catch (err) {
          disposed = true;
          throw err;
        }
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: BIRCH_FOREST_FLORA_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },
  registerInto(registry) {
    if (!registry || typeof registry.registerBiome !== 'function') {
      throw new TypeError('WorldContentRegistry with registerBiome() is required');
    }
    let count = 0;
    for (const entry of BIRCH_FOREST_FLORA_ENTRIES) {
      registry.registerBiome(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {
    STAMP_BOXES_CACHE.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c10_bir_buttress_giant_whitebirch: Object.freeze({ mod: _w7Flr0, vs: 0.0625, span: Object.freeze([71, 82, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -2.2188, y: 0, z: -2.5625 }), max: Object.freeze({ x: 2.2188, y: 5.125, z: 2.5625 }) }) }),
  c10_bir_crimson_five_lobe_maple: Object.freeze({ mod: _w7Flr1, vs: 0.0625, span: Object.freeze([68, 82, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -2.125, y: 0, z: -1.9063 }), max: Object.freeze({ x: 2.125, y: 5.125, z: 1.9063 }) }) }),
  c10_bir_forest_floor_moss_boulder: Object.freeze({ mod: _w7Flr2, vs: 0.045, span: Object.freeze([49, 25, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1025, y: 0, z: -1.0575 }), max: Object.freeze({ x: 1.1025, y: 1.125, z: 1.0575 }) }) }),
  c10_bir_fruited_wild_cherry_tree: Object.freeze({ mod: _w7Flr3, vs: 0.05, span: Object.freeze([71, 82, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -1.775, y: 0, z: -1.7 }), max: Object.freeze({ x: 1.775, y: 4.1, z: 1.7 }) }) }),
  c10_bir_fungi_rotting_wood_stump: Object.freeze({ mod: _w7Flr4, vs: 0.045, span: Object.freeze([41, 43, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9225, y: 0, z: -0.9225 }), max: Object.freeze({ x: 0.9225, y: 1.935, z: 0.9225 }) }) }),
  c10_bir_golden_autumn_sugar_maple: Object.freeze({ mod: _w7Flr5, vs: 0.05, span: Object.freeze([73, 84, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -1.825, y: 0, z: -1.925 }), max: Object.freeze({ x: 1.825, y: 4.2, z: 1.925 }) }) }),
  c10_bir_ivy_wrapped_tree_stump: Object.freeze({ mod: _w7Flr6, vs: 0.045, span: Object.freeze([49, 46, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1025, y: 0, z: -1.1025 }), max: Object.freeze({ x: 1.1025, y: 2.07, z: 1.1025 }) }) }),
  c10_bir_mossy_fallen_birch_log: Object.freeze({ mod: _w7Flr7, vs: 0.045, span: Object.freeze([57, 26, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2825, y: 0, z: -0.8325 }), max: Object.freeze({ x: 1.2825, y: 1.17, z: 0.8325 }) }) }),
  c10_bir_mossy_old_beech_tree: Object.freeze({ mod: _w7Flr8, vs: 0.05, span: Object.freeze([74, 82, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -1.85, y: 0, z: -1.725 }), max: Object.freeze({ x: 1.85, y: 4.1, z: 1.725 }) }) }),
  c10_bir_tiered_canopy_ancient_oak: Object.freeze({ mod: _w7Flr9, vs: 0.0625, span: Object.freeze([75, 83, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -2.3438, y: 0, z: -2.2188 }), max: Object.freeze({ x: 2.3438, y: 5.1875, z: 2.2188 }) }) }),
  c10_bir_towering_silver_poplar: Object.freeze({ mod: _w7Flr10, vs: 0.0625, span: Object.freeze([77, 83, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -2.4063, y: 0, z: -2.25 }), max: Object.freeze({ x: 2.4063, y: 5.1875, z: 2.25 }) }) }),
  c10_bir_twin_trunk_silverbirch: Object.freeze({ mod: _w7Flr11, vs: 0.0625, span: Object.freeze([71, 80, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -2.2188, y: 0, z: -1.7813 }), max: Object.freeze({ x: 2.2188, y: 5, z: 1.7813 }) }) }),
  c10_bir_verdant_tulip_poplar: Object.freeze({ mod: _w7Flr12, vs: 0.0625, span: Object.freeze([70, 82, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -2.1875, y: 0, z: -2.1563 }), max: Object.freeze({ x: 2.1875, y: 5.125, z: 2.1563 }) }) }),
  c10_bir_vine_draped_ancient_elm: Object.freeze({ mod: _w7Flr13, vs: 0.0625, span: Object.freeze([75, 83, 79]), bounds: Object.freeze({ min: Object.freeze({ x: -2.3438, y: 0, z: -2.4688 }), max: Object.freeze({ x: 2.3438, y: 5.1875, z: 2.4688 }) }) }),
  c10_bir_waterside_weeping_willow: Object.freeze({ mod: _w7Flr14, vs: 0.0625, span: Object.freeze([77, 84, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -2.4063, y: 0, z: -2.2813 }), max: Object.freeze({ x: 2.4063, y: 5.25, z: 2.2813 }) }) }),
  c10_bir_whitebirch_sapling_thicket: Object.freeze({ mod: _w7Flr15, vs: 0.0625, span: Object.freeze([67, 72, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -2.0938, y: 0, z: -2 }), max: Object.freeze({ x: 2.0938, y: 4.5, z: 2 }) }) }),
  c10_bir_woodedge_crooked_locust: Object.freeze({ mod: _w7Flr16, vs: 0.0625, span: Object.freeze([60, 82, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -1.875, y: 0, z: -2.2188 }), max: Object.freeze({ x: 1.875, y: 5.125, z: 2.2188 }) }) }),
  c10_bir_leaf_litter_seedpod_mat: Object.freeze({ mod: _w7Flr17, vs: 0.04, span: Object.freeze([39, 6, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0, z: -0.66 }), max: Object.freeze({ x: 0.78, y: 0.24, z: 0.66 }) }) }),
  c10_bir_marigold_dandelion_tuft: Object.freeze({ mod: _w7Flr18, vs: 0.04, span: Object.freeze([24, 26, 23]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0, z: -0.46 }), max: Object.freeze({ x: 0.48, y: 1.04, z: 0.46 }) }) }),
  c10_bir_mottled_saxifrage_rosette: Object.freeze({ mod: _w7Flr19, vs: 0.04, span: Object.freeze([25, 13, 25]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5, y: 0, z: -0.5 }), max: Object.freeze({ x: 0.5, y: 0.52, z: 0.5 }) }) }),
  c10_bir_bluebell_meadow_tuft: Object.freeze({ mod: _w7Flr20, vs: 0.022, span: Object.freeze([44, 50, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.484, y: 0, z: -0.506 }), max: Object.freeze({ x: 0.484, y: 1.1, z: 0.506 }) }) }),
  c10_bir_broadleaf_wood_fern_clump: Object.freeze({ mod: _w7Flr21, vs: 0.022, span: Object.freeze([64, 41, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -0.704, y: 0, z: -0.77 }), max: Object.freeze({ x: 0.704, y: 0.902, z: 0.77 }) }) }),
  c10_bir_creekbank_sweetflag_clump: Object.freeze({ mod: _w7Flr22, vs: 0.024, span: Object.freeze([62, 72, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -0.744, y: 0, z: -0.732 }), max: Object.freeze({ x: 0.744, y: 1.728, z: 0.732 }) }) }),
  c10_bir_fiddlehead_plume_fern: Object.freeze({ mod: _w7Flr23, vs: 0.022, span: Object.freeze([64, 38, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.704, y: 0, z: -0.726 }), max: Object.freeze({ x: 0.704, y: 0.836, z: 0.726 }) }) }),
  c10_bir_purple_elderberry_thicket: Object.freeze({ mod: _w7Flr24, vs: 0.03, span: Object.freeze([73, 59, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -1.095, y: 0, z: -0.975 }), max: Object.freeze({ x: 1.095, y: 1.77, z: 0.975 }) }) }),
  c10_bir_red_twig_dogwood_shrub: Object.freeze({ mod: _w7Flr25, vs: 0.045, span: Object.freeze([53, 39, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1925, y: 0, z: -1.0125 }), max: Object.freeze({ x: 1.1925, y: 1.755, z: 1.0125 }) }) }),
  c10_bir_viburnum_white_bloom_shrub: Object.freeze({ mod: _w7Flr26, vs: 0.045, span: Object.freeze([43, 35, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9675, y: 0, z: -0.99 }), max: Object.freeze({ x: 0.9675, y: 1.575, z: 0.99 }) }) }),
  c10_bir_woodshade_honeysuckle_bush: Object.freeze({ mod: _w7Flr27, vs: 0.045, span: Object.freeze([42, 32, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.945, y: 0, z: -1.0125 }), max: Object.freeze({ x: 0.945, y: 1.44, z: 1.0125 }) }) }),
});

export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export function verifyTemperateBirchPackContract() {
  return validateAssetPackDescriptor(pack);
}

export { NINE_POLITY_IDS };
export default pack;
