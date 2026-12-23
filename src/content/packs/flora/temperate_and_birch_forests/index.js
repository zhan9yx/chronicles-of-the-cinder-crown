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
import { finish as _w25Finish, grid as _w25Grid, paint as _w25Paint, strand as _w25Strand } from '../../../../core/VoxelV3SurfaceCraft.js';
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

function _w25PruneDisconnected(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const strideY = X * Z;
  const cx = Math.max(0, Math.min(X - 1, Math.round(sx)));
  const cy = Math.max(0, Math.min(Y - 1, Math.round(sy)));
  const cz = Math.max(0, Math.min(Z - 1, Math.round(sz)));
  let start = cy * strideY + cz * X + cx;
  if (!cells[start]) {
    let bestDist = Infinity;
    let bestIdx = -1;
    for (let y = 0; y < Math.min(Y, 24); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        for (let x = 0; x < X; x += 1) {
          const idx = y * strideY + z * X + x;
          if (!cells[idx]) continue;
          const d = Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(z - cz);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        }
      }
    }
    if (bestIdx < 0) return;
    start = bestIdx;
  }
  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;
  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    if (x > 0 && cells[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (x + 1 < X && cells[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (z > 0 && cells[cur - X] && !visited[cur - X]) { visited[cur - X] = 1; queue[tail++] = cur - X; }
    if (z + 1 < Z && cells[cur + X] && !visited[cur + X]) { visited[cur + X] = 1; queue[tail++] = cur + X; }
    if (y > 0 && cells[cur - strideY] && !visited[cur - strideY]) { visited[cur - strideY] = 1; queue[tail++] = cur - strideY; }
    if (y + 1 < Y && cells[cur + strideY] && !visited[cur + strideY]) { visited[cur + strideY] = 1; queue[tail++] = cur + strideY; }
  }
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function _w25RetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function _w25MakeFoliageShader(paletteHexes, baseY, spanY) {
  const n = paletteHexes.length;
  const painters = paletteHexes.map((h) => _w25Paint('thatch', h));
  return (x, y, z) => {
    const hNorm = (y - baseY) / Math.max(4, spanY);
    const organic =
      Math.sin(x * 0.33 + z * 0.29) * Math.cos(y * 0.37 - x * 0.21) * 0.65 +
      Math.sin(x * 0.71 - y * 0.53 + z * 0.61) * 0.25;
    const sunBias = (x * 0.012 + z * 0.01) > 0.35 ? 0.38 : 0;
    const idx = Math.max(0, Math.min(n - 1, Math.round(hNorm * (n - 1) + organic + sunBias)));
    return painters[idx](x, y, z);
  };
}

function _w25TaperedLimb(g, pts, r0, r1, painter) {
  if (pts.length < 2) return;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const sub = 3;
    for (let s = 0; s < sub; s += 1) {
      const t0 = s / sub;
      const t1 = (s + 1) / sub;
      const gt = (i - 1 + (t0 + t1) * 0.5) / (pts.length - 1);
      const r = Math.max(0.85, r0 + (r1 - r0) * gt);
      const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[2] + (b[2] - a[2]) * t0];
      const p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, a[2] + (b[2] - a[2]) * t1];
      _w25Strand(g, [p0, p1], painter, r);
    }
  }
}

function _w25FoliageCloud(g, cx, cy, cz, rx, ry, rz, shader, seed = 0) {
  g.ellipsoid(cx, cy, cz, rx, ry, rz, shader);
  const offsets = [
    [rx * 0.48, ry * 0.16, rz * 0.22, 0.68, 0.74, 0.66],
    [-rx * 0.46, -ry * 0.1, rz * 0.3, 0.66, 0.72, 0.68],
    [rx * 0.18, ry * 0.24, -rz * 0.46, 0.64, 0.7, 0.68],
    [-rx * 0.28, ry * 0.3, -rz * 0.2, 0.58, 0.68, 0.6],
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const [ox, oy, oz, sx, sy, sz] = offsets[i];
    const rot = seed * 0.7 + i * 1.1;
    const dx = ox * Math.cos(rot) - oz * Math.sin(rot);
    const dz = ox * Math.sin(rot) + oz * Math.cos(rot);
    g.ellipsoid(cx + dx, cy + oy, cz + dz, rx * sx, ry * sy, rz * sz, shader);
  }
}

function _w25BuildHydrangeaShrub(id, ctx) {
  const vs = 0.02;
  const g = _w25Grid(101, 90, 97, vs);
  const cx = 50;
  const cz = 48;
  const woodyStem = _w25Paint('timber', 0x5e4b3c);
  const soilFn = _w25Paint('ashlar', 0x382b20);
  const mossFn = _w25Paint('thatch', 0x457335);
  const deepLeaves = _w25MakeFoliageShader([0x193d21, 0x26572e, 0x38753f, 0x4f9453, 0x6eb36c], 10, 58);

  // Grounded multi-lobed woodland humus & moss pad with fallen petals
  g.ellipsoid(cx, 1, cz, 32, 2.3, 30, (x, y, z) => {
    const w = Math.sin(x * 0.21 + 14) + Math.cos(z * 0.23 - 14);
    return y >= 2 || w > 0.15 ? mossFn(x, y, z) : soilFn(x, y, z);
  });
  for (let i = 0; i < 7; i += 1) {
    const ang = i * 0.9 + 7;
    const dist = 32 * (0.58 + (i % 3) * 0.14);
    g.ellipsoid(
      cx + Math.cos(ang) * dist,
      1,
      cz + Math.sin(ang) * (30 / 32) * dist,
      9 + (i % 4) * 2,
      1.8,
      8 + ((i + 1) % 4) * 2,
      i % 2 === 0 ? mossFn : soilFn
    );
  }
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + Math.sin(i * 1.7 + 14) * 0.22;
    const reach = 24 * (0.82 + ((i * 3) % 5) * 0.08);
    const p = (r, y, twist = 0) => [cx + Math.cos(ang + twist) * r, y, cz + Math.sin(ang + twist) * r];
    _w25TaperedLimb(g, [p(2, 6, 0), p(reach * 0.35, 2.7, 0.08), p(reach * 0.72, 4, -0.06), p(reach, 1, 0.05)], 3.2, 1.2, woodyStem);
  }
  for (let i = 0; i < 24; i += 1) {
    const ang = i * 2.399 + 14;
    const dist = 8 + ((i * 7) % 26);
    g.ellipsoid(Math.round(cx + Math.cos(ang) * dist), 2, Math.round(cz + Math.sin(ang) * dist * 0.94), 2.1, 0.9, 1.7, i % 2 === 0 ? 0x89b4f5 : 0xd9a7eb);
  }

  // Hydrangea palettes: [deep crevice, mid-tone, soft sunlit, bright floret tip]
  const bloomPalettes = [
    [0x3c62b5, 0x6290e0, 0x99c4fa, 0xdbeeff], // Ice-blue
    [0x5940a8, 0x8265d1, 0xb59ef0, 0xe8e0ff], // Lavender-violet
    [0x913f88, 0xbf68b5, 0xeb9fda, 0xfce3f6], // Soft rose-lilac
  ];

  for (let i = 0; i < 15; i += 1) {
    const tier = i < 3 ? 0 : i < 9 ? 1 : 2;
    const ang = i * 2.399 + 0.3;
    const rad = tier === 0 ? 10 : tier === 1 ? 23 : 33;
    const by = tier === 0 ? 66 : tier === 1 ? 52 - (i % 3) * 4 : 34 - (i % 3) * 4;
    const bx = cx + Math.cos(ang) * rad;
    const bz = cz + Math.sin(ang) * (rad * 0.94);

    _w25TaperedLimb(g, [[cx, 3, cz], [cx + Math.cos(ang) * (rad * 0.5), by * 0.55, cz + Math.sin(ang) * (rad * 0.5)], [bx, by, bz]], 2.4, 1.2, woodyStem);
    _w25FoliageCloud(g, bx, by - 7, bz, 12.5, 7.5, 12.0, deepLeaves, i);

    // Organic irregular mophead hydrangea bloom made of clustered floret tufts (zero linear stripes)
    const pal = bloomPalettes[i % 3];
    const centerY = by + 4.2;
    const seed = i * 3.17 + 1.1;
    const tuftShader = (x, y, z) => {
      const dx = x - bx;
      const dy = y - centerY;
      const dz = z - bz;
      const relH = dy / 7.8; // -1 underside .. +1 crown peak
      // Multi-frequency organic floret pocket noise (breaks all diagonal stripes)
      const n1 = Math.sin(x * 0.62 + z * 0.51 + seed) * Math.cos(y * 0.68 - x * 0.37 + seed * 0.7);
      const n2 = Math.cos(z * 1.07 - y * 0.93 + x * 0.45 + seed * 1.4) * 0.45;
      const radialLift = Math.min(1, Math.hypot(dx, dz) / 9.0) * 0.25;
      const sunLift = (dx * 0.03 + dz * 0.025);
      const score = relH * 0.72 + radialLift + (n1 + n2) * 0.52 + sunLift;
      if (score < -0.28) return pal[0];
      if (score < 0.14) return pal[1];
      if (score < 0.52) return pal[2];
      return pal[3];
    };

    // Sculpted core bloom cluster with organic scalloped silhouette (replaces uniform sphere)
    const rx = 8.1;
    const ry = 6.9;
    const rz = 7.9;
    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const angL = Math.atan2(dz, dx);
          const lobe = 1 + 0.14 * Math.sin(angL * 3 + seed) + 0.1 * Math.cos(angL * 5 - seed * 1.3) + 0.08 * Math.sin(dy * 0.65 + seed);
          const d2 = (dx / (rx * lobe)) ** 2 + (dy / (ry * (dy < 0 ? 0.88 : 1.04))) ** 2 + (dz / (rz * lobe)) ** 2;
          if (d2 <= 1.0) {
            const vx = Math.round(bx + dx);
            const vy = Math.round(centerY + dy);
            const vz = Math.round(bz + dz);
            // Tiny shallow floret dimples along the outer rim for lush mophead texture
            if (d2 > 0.82 && Math.sin(vx * 0.9 + vy * 1.1 + vz * 0.8 + seed) > 0.58) continue;
            g.set(vx, vy, vz, tuftShader(vx, vy, vz));
          }
        }
      }
    }

    // 9 irregular protruding floret tufts breaking the spherical outline in all 3D directions
    for (let f = 0; f < 9; f += 1) {
      const fa = f * 2.39996 + i * 0.85;
      const elev = (f % 3 === 0 ? 0.55 : f % 3 === 1 ? 0.05 : -0.32) + Math.sin(f + i) * 0.18;
      const dist = 4.8 + (f % 3) * 0.8;
      const tx = bx + Math.cos(fa) * dist * Math.cos(elev);
      const ty = centerY + Math.sin(elev) * 4.8;
      const tz = bz + Math.sin(fa) * dist * Math.cos(elev);
      const tr = 2.6 + (f % 2) * 0.9;
      g.ellipsoid(tx, ty, tz, tr, tr * 0.86, tr * 0.94, tuftShader);
    }
  }

  _w25PruneDisconnected(g, cx, 2, cz);
  _w25RetagMatte(g, (x, y, z, r, gr, b) => {
    if (b > gr + 10 && (r > 95 || b > 140)) return 'blossom';
    if (r > gr + 18 && b > gr + 12 && r > 140) return 'blossom';
    if (gr > r + 8 && gr > b + 6) return y <= 4 ? 'moss' : 'foliage';
    if (y <= 4 && r < 95 && gr < 75) return 'soil';
    return 'bark';
  });
  return _w25Finish(id, g, ctx);
}

function _w25BuildWildBriarRoseHedge(id, ctx) {
  const vs = 0.022;
  const g = _w25Grid(111, 88, 81, vs);
  const cx = 55;
  const cz = 40;
  const thornyCane = _w25Paint('timber', 0x524c30);
  const thornTip = _w25Paint('timber', 0x6b5838);
  const briarLeaves = _w25MakeFoliageShader([0x1f4522, 0x2f602d, 0x457f3c, 0x629d4f, 0x84bc66], 8, 60);

  // Elongated hedge turf apron (wider along X)
  g.ellipsoid(cx, 1, cz, 46, 2.4, 28, _w25Paint('thatch', 0x4b7834));
  g.ellipsoid(cx, 0, cz, 48, 1.5, 30, _w25Paint('ashlar', 0x3b2d22));

  // Dense lower/mid hedge body with irregular asymmetrical crown tufts (zero smooth top balls)
  for (let hx = -36; hx <= 36; hx += 10) {
    const hVar = ((Math.abs(hx) * 11) % 13) - 6;
    const zShift = Math.sin(hx * 0.19) * 5;
    _w25FoliageCloud(g, cx + hx, 16 + (hVar % 4), cz + zShift * 0.4, 13.5, 11.5, 17.5, briarLeaves, hx + 100);
    _w25FoliageCloud(g, cx + hx + 2, 29 + hVar * 0.7, cz + (hx % 2 === 0 ? 6 : -6), 12.5, 10.5, 14.5, briarLeaves, hx + 200);
    // Irregular jagged upper tufts with varied heights & widths
    const topH = 40 + ((Math.abs(hx * 5 + 17) % 15) - 4);
    const topRx = 8.5 + (Math.abs(hx) % 5);
    const topRz = 9.0 + (Math.abs(hx * 3) % 5);
    g.ellipsoid(cx + hx - 2, topH, cz + zShift * 0.7, topRx, 7.2 + (Math.abs(hx) % 3), topRz, briarLeaves);
    // Offset sprig tuft breaking up rounded tops
    g.ellipsoid(cx + hx + (hx % 2 === 0 ? 5 : -5), topH + 5, cz + (hx % 3 - 1) * 4, 5.2, 4.4, 5.0, briarLeaves);
  }

  // Roughen crown silhouette with jagged protruding leafy sprays
  for (let s = 0; s < 16; s += 1) {
    const sx = cx - 40 + (s * 5.3);
    const sz = cz + Math.sin(s * 2.1) * 11;
    const sy = 42 + ((s * 7) % 14);
    g.ellipsoid(sx, sy, sz, 4.5 + (s % 3), 3.8 + (s % 2) * 1.4, 4.2 + (s % 3), briarLeaves);
  }

  // Graceful slender arching thorny briar canes reaching outward & slightly above the top canopy
  for (let i = 0; i < 16; i += 1) {
    const xBase = cx - 35 + (i % 8) * 10;
    const zDir = i < 8 ? 1 : -1;
    const archH = 51 + (i % 4) * 4; // graceful wide arcs instead of tall vertical horns
    const tipX = xBase + (i % 2 === 0 ? 15 : -14);
    const tipZ = cz + zDir * (20 + (i % 3) * 5);
    const pMid = [xBase + (i % 2 === 0 ? 6 : -6), archH * 0.80, cz + zDir * 8];
    const pPeak = [xBase + (i % 2 === 0 ? 11 : -10), archH, cz + zDir * 14];
    const pTip = [tipX, 32 + (i % 4) * 5, tipZ];
    _w25TaperedLimb(g, [[xBase, 2, cz], pMid, pPeak, pTip], 1.5, 0.7, thornyCane);
    // Tiny thorn spurs along the arching cane
    g.box(Math.round(pPeak[0]), Math.round(pPeak[1] + 1), Math.round(pPeak[2]), Math.round(pPeak[0]), Math.round(pPeak[1] + 1), Math.round(pPeak[2] + zDir), thornTip);
    g.box(Math.round(pMid[0]), Math.round(pMid[1] + 1), Math.round(pMid[2] + zDir), Math.round(pMid[0]), Math.round(pMid[1] + 1), Math.round(pMid[2] + zDir), thornTip);
    // Leaf sprigs along the arching cane & peak so canes blend organically into the wild hedge
    g.ellipsoid(pPeak[0], pPeak[1] - 1, pPeak[2], 3.8, 3.0, 3.6, briarLeaves);
    g.ellipsoid((pPeak[0] + tipX) * 0.5, (pPeak[1] + pTip[1]) * 0.5, (pPeak[2] + tipZ) * 0.5, 4.8, 3.8, 4.4, briarLeaves);
    g.ellipsoid(tipX, pTip[1], tipZ - zDir * 2, 4.2, 3.4, 3.8, briarLeaves);
  }

  // Varied open five-petal wild briar roses distributed organically across ALL faces & crown top
  const roseCoords = [];
  for (let r = 0; r < 28; r += 1) {
    const u = ((r * 37 + 11) % 100) / 100;
    const rx = Math.round(cx - 41 + u * 82);
    const faceMode = r % 5;
    let ry;
    let rz;
    let nz = 0;
    let ny = 0;
    if (faceMode === 4) {
      // Top crown blossom (breaks horizontal mid-band pattern!)
      ry = 48 + ((r * 13) % 16);
      rz = Math.round(cz + Math.sin(r * 2.4) * 10);
      ny = 1;
    } else {
      const side = faceMode < 2 ? 1 : -1;
      ry = 14 + ((r * 19) % 44);
      rz = Math.round(cz + side * (13 + (r % 4) * 3.5));
      nz = side;
    }
    roseCoords.push([rx, ry, rz, nz, ny]);
    _w25Strand(g, [[rx, Math.max(4, ry - 4), cz], [rx, ry, rz]], briarLeaves, 1.1);
    const petalHex = r % 3 === 0 ? 0xfbf0f4 : r % 3 === 1 ? 0xf5b3c6 : 0xe4809b;
    for (let p = 0; p < 5; p += 1) {
      const pa = (p / 5) * Math.PI * 2 + r * 0.41;
      if (ny > 0) {
        g.ellipsoid(rx + Math.cos(pa) * 2.3, ry + 1.0, rz + Math.sin(pa) * 2.3, 1.9, 1.4, 1.9, petalHex);
      } else {
        g.ellipsoid(rx + Math.cos(pa) * 2.3, ry + Math.sin(pa) * 2.0, rz + nz * 1.1, 1.9, 1.8, 1.4, petalHex);
      }
    }
    if (ny > 0) {
      g.box(rx - 1, ry + 1, rz - 1, rx + 1, ry + 2, rz + 1, 0xf5c838);
    } else {
      g.box(rx - 1, ry - 1, rz + nz, rx + 1, ry + 1, rz + nz * 2, 0xf5c838);
    }
  }

  // Scattered clusters of scarlet-red rosehips across lower, mid, side, and upper hedge
  for (let h = 0; h < 20; h += 1) {
    const hx = Math.round(cx - 40 + ((h * 29 + 7) % 81));
    const side = h % 2 === 0 ? 1 : -1;
    const isTop = h % 4 === 0;
    const hy = isTop ? 46 + (h % 12) : 12 + ((h * 17) % 38);
    const hz = isTop ? Math.round(cz + Math.cos(h * 1.9) * 11) : Math.round(cz + side * (14 + (h % 3) * 3));
    _w25Strand(g, [[hx, Math.max(4, hy - 3), cz + (isTop ? 0 : side * 5)], [hx, hy, hz]], thornyCane, 0.9);
    const hipHex = h % 3 === 0 ? 0xd93829 : h % 3 === 1 ? 0xc22b20 : 0xe3542d;
    g.ellipsoid(hx, hy, hz, 1.5, 1.8, 1.5, hipHex);
    // Secondary twin rosehip berry on alternating clusters
    if (h % 2 === 0) {
      g.ellipsoid(hx + (h % 4 === 0 ? 2 : -2), hy + 1.5, hz + side, 1.3, 1.6, 1.3, hipHex);
    }
  }

  _w25PruneDisconnected(g, cx, 1, cz);
  _w25RetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > gr + 25 && r > 150) return 'blossom';
    if (r > 180 && gr > 140 && b < 90) return 'blossom';
    if (gr > r + 8 && gr > b + 6) return y <= 4 ? 'moss' : 'foliage';
    if (y <= 3 && r < 90 && gr < 70) return 'soil';
    return 'bark';
  });
  return _w25Finish(id, g, ctx);
}

function _w25PolishAssignedEntry(entry) {
  if (entry.id === 'c10_bir_hydrangea_bloom_shrub') {
    return Object.freeze({
      ...entry,
      buildVisual(ctx = {}) {
        return _w25BuildHydrangeaShrub(entry.id, ctx);
      },
    });
  }
  if (entry.id === 'c10_bir_wild_briar_rose_hedge') {
    return Object.freeze({
      ...entry,
      buildVisual(ctx = {}) {
        return _w25BuildWildBriarRoseHedge(entry.id, ctx);
      },
    });
  }
  return entry;
}

export const BIRCH_FOREST_FLORA_ENTRIES = Object.freeze(
  BIRCH_FOREST_FLORA_SPECS.map((spec) =>
    _w25PolishAssignedEntry(
      upgradeBirchForestPart2Entry(upgradeBirchForestPart1Entry(createBirchFloraEntryDescriptor(spec)))
    )
  )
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
