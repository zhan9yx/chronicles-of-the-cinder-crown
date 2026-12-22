/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/index.js
 * Wave 7 Round C7 / Resculpt Wave R2-04a + Voxel V3 Wave 16 Carbon-01 Full-Pack 24/24 Lazy-Loadable Asset Pack:
 * `pack_c7_legacy_wardrobe_zone_meta` (domain: 'wardrobe').
 *
 * Deliverables:
 * A. Complete rigid micro-voxel vs Route C soft-cloth partition index (`LEGACY_WARDROBE_ZONE_INDEX`
 *    & `resolveGarmentRigidSoftZones`) covering all 119 historical C1-C6 garments across the 50
 *    manifest packs, all 140 core 7-slot x 20-set wardrobe garments, and 20 C7 garments,
 *    packaged into 4 slot-group `category: 'narrative'` V3 tailor-mannequin & codex atlas entries + direct module/pack exports.
 * B. 20 V3-mastercraft multi-cultural daily casual & occupational workwear 3D micro-voxel garments
 *    (`category: 'garment'`) with Baked Vertex AO, continuous draped aprons/slickers/mantles,
 *    dual-channel dyeing, `{ contractBudget: true }` `budgetVariant`, and `hybridRenderHints`.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  LEGACY_WARDROBE_SLOT_DEFAULTS,
  LEGACY_WARDROBE_ZONE_INDEX,
  LEGACY_WARDROBE_ZONE_LIST,
  buildSlotGroupAtlasRecords,
  resolveGarmentRigidSoftZones,
} from './legacyWardrobeZoneIndex.js';
import {
  WORKWEAR_SHARED_MATERIAL_KEYS,
  buildWorkwearVisualHandle,
  buildZoneAtlasDataHandle,
  parseDyeHex,
} from './workwearVoxelMesher.js';
import { C7_DAILY_WORKWEAR_SPECS } from './dailyWorkwearSculptors.js';
import { upgradeLegacyWardrobeEntry } from './mastercraftPart1.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const PACK_ID = 'pack_c7_legacy_wardrobe_zone_meta';
const EXPECTED_GARMENT_DECLARED_DRAW_CALLS = 2;
const MIN_GARMENT_DECLARED_PRIMITIVES = 14;
const MAX_GARMENT_DECLARED_PRIMITIVES = 72;
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_BOUNDS_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

let _loadScopeSeq = 0;

export {
  LEGACY_WARDROBE_ZONE_INDEX,
  LEGACY_WARDROBE_ZONE_LIST,
  LEGACY_WARDROBE_SLOT_DEFAULTS,
  resolveGarmentRigidSoftZones,
  WORKWEAR_SHARED_MATERIAL_KEYS,
  parseDyeHex,
};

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

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const ZERO_BOUNDS = Object.freeze({
  min: Object.freeze({ x: 0, y: 0, z: 0 }),
  max: Object.freeze({ x: 0, y: 0, z: 0 }),
});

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

function freezeMeasuredBounds(rawBounds, id, label) {
  if (!isPlainMetricsObject(rawBounds)) {
    throw new TypeError(`Invalid bounds "${label}" for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(rawBounds, DESCRIPTOR_METRICS_BOUNDS_KEYS, label);
  const min = freezeMeasuredVec3(
    readOwnMetricsData(rawBounds, 'min', `${label}.min`),
    `${label}.min`
  );
  const max = freezeMeasuredVec3(
    readOwnMetricsData(rawBounds, 'max', `${label}.max`),
    `${label}.max`
  );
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

function readOptionalLod0Summary(metrics, id, rowPath) {
  if (!Object.prototype.hasOwnProperty.call(metrics, 'lod0')) {
    return null;
  }
  const lodPath = `${rowPath}.metrics.lod0`;
  const rawLod = readOwnMetricsData(metrics, 'lod0', lodPath);
  if (!isPlainMetricsObject(rawLod)) {
    throw new TypeError(`Invalid lod0 payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(rawLod, null, lodPath);
  const bounds = Object.prototype.hasOwnProperty.call(rawLod, 'bounds')
    ? freezeMeasuredBounds(readOwnMetricsData(rawLod, 'bounds', `${lodPath}.bounds`), id, `${lodPath}.bounds`)
    : null;
  const vertexCount = Object.prototype.hasOwnProperty.call(rawLod, 'vertexCount')
    ? readNonNegativeMetricsInt(rawLod, 'vertexCount', `${lodPath}.vertexCount`)
    : null;
  const drawCalls = Object.prototype.hasOwnProperty.call(rawLod, 'drawCalls')
    ? readNonNegativeMetricsInt(rawLod, 'drawCalls', `${lodPath}.drawCalls`)
    : null;
  let voxelSizeMeters = null;
  if (Object.prototype.hasOwnProperty.call(rawLod, 'voxelSizeMeters')) {
    const rawVs = readOwnMetricsData(rawLod, 'voxelSizeMeters', `${lodPath}.voxelSizeMeters`);
    if (typeof rawVs !== 'number' || !Number.isFinite(rawVs) || rawVs < 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" at ${lodPath} in ${PACK_ID} descriptorMetrics.json`);
    }
    voxelSizeMeters = rawVs === 0 ? 0 : rawVs;
  }
  return Object.freeze({ bounds, vertexCount, drawCalls, voxelSizeMeters });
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
    const rawVoxelSize = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    if (typeof rawVoxelSize !== 'number' || !Number.isFinite(rawVoxelSize) || rawVoxelSize < 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const voxelSizeMeters = rawVoxelSize === 0 ? 0 : rawVoxelSize;
    const lod0 = readOptionalLod0Summary(metrics, id, rowPath);
    metricsById.set(
      id,
      Object.freeze({
        bounds,
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
        lod0,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function assertNarrativeAtlasMetrics(spec) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  for (const axis of DESCRIPTOR_METRICS_AXES) {
    if (measured.bounds.min[axis] !== 0 || measured.bounds.max[axis] !== 0) {
      throw new Error(
        `descriptorMetrics.json bounds mismatch for narrative entry "${spec.id}" on axis "${axis}"`
      );
    }
  }
  if (measured.declaredVertices !== 0) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=0`
    );
  }
  if (measured.declaredPrimitives !== 0) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=0`
    );
  }
  if (measured.declaredDrawCalls !== 0) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=0`
    );
  }
  if (measured.voxelSizeMeters !== 0) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=0`
    );
  }
  return measured;
}

function getMeasuredWorkwearMetrics(spec) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    expectedVoxelSize <= 0 ||
    measured.voxelSizeMeters <= 0 ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_VOXEL_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  if (measured.bounds.min.y !== 0) {
    throw new Error(
      `descriptorMetrics.json bounds mismatch for "${spec.id}": min.y=${measured.bounds.min.y}, expected=0`
    );
  }
  for (const axis of DESCRIPTOR_METRICS_AXES) {
    if (measured.bounds.max[axis] <= measured.bounds.min[axis]) {
      throw new Error(
        `descriptorMetrics.json degenerate bounds for "${spec.id}" on axis "${axis}"`
      );
    }
  }
  const cap = ASSET_BUDGETS.garment;
  if (measured.declaredVertices < 1 || measured.declaredVertices > cap.maxVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}`
    );
  }
  const maxPrims = Math.min(MAX_GARMENT_DECLARED_PRIMITIVES, cap.maxPrimitives);
  if (measured.declaredPrimitives < MIN_GARMENT_DECLARED_PRIMITIVES || measured.declaredPrimitives > maxPrims) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== EXPECTED_GARMENT_DECLARED_DRAW_CALLS) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_GARMENT_DECLARED_DRAW_CALLS}`
    );
  }
  if (measured.lod0 !== null) {
    if (measured.lod0.vertexCount !== null && measured.lod0.vertexCount !== measured.declaredVertices) {
      throw new Error(
        `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, lod0=${measured.lod0.vertexCount}`
      );
    }
    if (measured.lod0.drawCalls !== null && measured.lod0.drawCalls !== measured.declaredDrawCalls) {
      throw new Error(
        `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, lod0=${measured.lod0.drawCalls}`
      );
    }
    if (
      measured.lod0.voxelSizeMeters !== null &&
      Math.abs(measured.lod0.voxelSizeMeters - measured.voxelSizeMeters) > DESCRIPTOR_METRICS_VOXEL_EPSILON
    ) {
      throw new Error(
        `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, lod0=${measured.lod0.voxelSizeMeters}`
      );
    }
    if (measured.lod0.bounds !== null) {
      for (const corner of ['min', 'max']) {
        for (const axis of DESCRIPTOR_METRICS_AXES) {
          if (
            Math.abs(measured.bounds[corner][axis] - measured.lod0.bounds[corner][axis]) >
            DESCRIPTOR_METRICS_BOUNDS_EPSILON
          ) {
            throw new Error(
              `descriptorMetrics.json bounds mismatch for "${spec.id}" vs lod0 at ${corner}.${axis}`
            );
          }
        }
      }
    }
  }
  return measured;
}

const NARRATIVE_BUDGET = Object.freeze({
  category: 'narrative',
  geometryMode: 'procedural_data_only',
  maxPrimitives: 0,
  declaredPrimitives: 0,
  maxVertices: 0,
  declaredVertices: 0,
  maxDrawCalls: 0,
  declaredDrawCalls: 0,
  sharedMaterialKeys: Object.freeze([]),
  instanced: false,
  voxelSizeMeters: 0,
  usesSmoothPrimitives: false,
});

const ZONE_ATLAS_NARRATIVE_SPECS = Object.freeze([
  {
    id: 'c7_wzone_atlas_head_face',
    name: '冠帽面饰分区',
    nameEn: 'Headwear and Face Accessory Rigid-Soft Partition Codex',
    lore: '收录全境冠帽兜帽与镜框面具的刚体帽檐同飘带面纱边界，确保硬质金银箍件稳固不变形，丝绸羽饰随风轻摆。',
    slotGroup: ['headwear_hat', 'face_accessory'],
    tags: ['wardrobe', 'zone_atlas', 'headwear_hat', 'face_accessory', 'route_c_meta'],
  },
  {
    id: 'c7_wzone_atlas_upper_torso',
    name: '上装胸甲分区',
    nameEn: 'Upper Garment and Cuirass Rigid-Soft Partition Codex',
    lore: '梳理各族胸甲肩板与常服短袄的软硬裁片分界，铆铜护胸与前臂护箍保持微体素刚性，袍摆围巾可切换柔体摆动。',
    slotGroup: ['upper_outfit'],
    tags: ['wardrobe', 'zone_atlas', 'upper_outfit', 'cuirass_meta', 'route_c_meta'],
  },
  {
    id: 'c7_wzone_atlas_lower_foot',
    name: '下装鞋靴分区',
    nameEn: 'Lower Trousers Skirt and Footwear Partition Codex',
    lore: '标定长裤褶裙与工匠铁靴的骨骼锚点分区，护膝绑腿与防滑厚靴底严守硬质轮廓，百褶裙裾在迈步时自然舒展。',
    slotGroup: ['lower_outfit', 'footwear_shoes'],
    tags: ['wardrobe', 'zone_atlas', 'lower_outfit', 'footwear_shoes', 'route_c_meta'],
  },
  {
    id: 'c7_wzone_atlas_cloak_waist',
    name: '披风腰饰分区',
    nameEn: 'Cloak Backpiece and Waist Ornament Partition Codex',
    lore: '划清远行大氅背篓与束腰围裙的物理摆幅权重，领口胸针背架同腰带铜扣稳锁躯干，披风垂尾与腰绶顺风飘拂。',
    slotGroup: ['cloak_backpiece', 'waist_ornament'],
    tags: ['wardrobe', 'zone_atlas', 'cloak_backpiece', 'waist_ornament', 'route_c_meta'],
  },
]);

function createZoneAtlasNarrativeEntry(spec) {
  assertNarrativeAtlasMetrics(spec);
  const records = buildSlotGroupAtlasRecords(spec.slotGroup);
  const softToggleCount = records.filter((r) => r.canToggleRouteC).length;

  const zoneAtlasMeta = Object.freeze({
    atlasId: spec.id,
    coveredSlots: Object.freeze([...spec.slotGroup]),
    totalRecords: records.length,
    routeCToggleableCount: softToggleCount,
    pureRigidCount: records.length - softToggleCount,
    records,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 35,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const i18nKey = `pack.c7.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.wardrobe.${spec.id}.lore`;

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: 'narrative',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: ZERO_BOUNDS,
    colliders: Object.freeze([]),
    budget: NARRATIVE_BUDGET,
    iconRecipe,
    zoneAtlasMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'ancient_guild_codex',
        requiredGuildPlateRank: 'F',
        appraisalDifficultyDc: 10,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
          disguisedStats: { coveredSlots: spec.slotGroup.length, totalRecords: records.length },
          suspiciousAuraHintZh: '纸页绘满精确裁片边界与针脚铜扣标尺',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral_balance',
          trueRarity: 'rare',
          trueStats: {
            coveredSlots: spec.slotGroup.length,
            totalRecords: records.length,
            routeCToggleableCount: softToggleCount,
          },
          passivePowers: ['tailor_zone_partition_reference'],
        },
      });
      inst.zoneAtlasMeta = zoneAtlasMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildZoneAtlasDataHandle(entry, ctx);
    },
  });

  return entry;
}

function createWorkwearGarmentEntry(spec) {
  const zoneRecord = resolveGarmentRigidSoftZones(spec.id);
  if (!zoneRecord) {
    throw new Error(`[pack_c7_legacy_wardrobe_zone_meta] Missing zone index entry for "${spec.id}"`);
  }

  const metrics = getMeasuredWorkwearMetrics(spec);
  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = spec.shellOffsetMeters;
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
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([WORKWEAR_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([WORKWEAR_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([WORKWEAR_SHARED_MATERIAL_KEYS[1]]),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const hybridRenderHints = Object.freeze({
    routeVersion: 'route_c_v1',
    canToggleRouteC: zoneRecord.canToggleRouteC,
    rigidMicroVoxelZones: zoneRecord.rigidMicroVoxelZones,
    softClothZones: zoneRecord.routeCSoftClothZones,
    anchorSockets: Object.freeze([...spec.requiredBones]),
    materialFinish: spec.materialFinish,
    dualDyeMaskReady: true,
  });

  const dyeMaskChannels = Object.freeze({
    primaryChannel: spec.defaultPrimaryDyeId,
    secondaryChannel: spec.defaultSecondaryDyeId,
    fixedTrimChannel: WORKWEAR_SHARED_MATERIAL_KEYS[1],
  });

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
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
    dyeMaskChannels,
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: spec.collectionId,
    acquisitionChannels: Object.freeze([...spec.acquisitionChannels]),
    hybridRenderHints,
    iconRecipe,
  });

  const bounds = metrics.bounds;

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

  const cap = ASSET_BUDGETS.garment;
  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: metrics.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: metrics.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: metrics.declaredDrawCalls,
    sharedMaterialKeys: WORKWEAR_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: metrics.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const frozenSpec = Object.freeze({
    ...spec,
    hybridRenderHints,
  });

  const i18nKey = `pack.c7.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.wardrobe.${spec.id}.lore`;

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    occupationGroup: spec.occupationGroup,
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
    hybridRenderHints,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.guildRank,
        appraisalDifficultyDc: 10,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'common',
          disguisedStats: { slot: spec.slot, shellLayer: spec.shellLayer },
          suspiciousAuraHintZh: '针脚结实细密，五金扣件专为日常劳作加固',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'uncommon',
          trueStats: {
            slot: spec.slot,
            shellLayer: spec.shellLayer,
            shellOffsetMeters: spec.shellOffsetMeters,
            polityId: spec.polityId,
            canToggleRouteC: zoneRecord.canToggleRouteC,
          },
          passivePowers: [`workwear_comfort_${spec.occupationGroup}`],
        },
      });
    },
    buildVisual(ctx = {}) {
      const grid = spec.sculptFn();
      return buildWorkwearVisualHandle(frozenSpec, grid, ctx);
    },
  });
}

export const ZONE_ATLAS_NARRATIVE_ENTRIES = Object.freeze(
  ZONE_ATLAS_NARRATIVE_SPECS.map((spec) => upgradeLegacyWardrobeEntry(createZoneAtlasNarrativeEntry(spec)))
);

export const DAILY_WORKWEAR_GARMENT_ENTRIES = Object.freeze(
  C7_DAILY_WORKWEAR_SPECS.map((spec) => upgradeLegacyWardrobeEntry(createWorkwearGarmentEntry(spec)))
);

import { applyWave9cV2Entries } from '../wave9c_v2/wire.js';
import * as _w9cMod0 from '../wave9c_v2/c7_wzone_trade_silk_collar_coat.js';
import * as _w9cMod1 from '../wave9c_v2/c7_wzone_trade_courier_short_jacket.js';
import * as _w9cMod2 from '../wave9c_v2/c7_wzone_fish_highwaist_waders.js';
import * as _w9cMod3 from '../wave9c_v2/c7_wzone_trade_caravan_windrobe.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c7_wzone_trade_silk_collar_coat: _w9cMod0,
  c7_wzone_trade_courier_short_jacket: _w9cMod1,
  c7_wzone_fish_highwaist_waders: _w9cMod2,
  c7_wzone_trade_caravan_windrobe: _w9cMod3,
});

import { applyWave10cV2Entries } from '../wave10c_v2/wire.js';
import * as _w10cMod0 from '../wave10c_v2/c7_wzone_fish_tungoil_slicker.js';
import * as _w10cMod1 from '../wave10c_v2/c7_wzone_farm_mudguard_puttees.js';
import * as _w10cMod2 from '../wave10c_v2/c7_wzone_forge_miner_canvas_suit.js';
import * as _w10cMod3 from '../wave10c_v2/c7_wzone_trade_multibutton_clerk_vest.js';
import * as _w10cMod4 from '../wave10c_v2/c7_wzone_alch_forager_light_tunic.js';
import * as _w10cMod5 from '../wave10c_v2/c7_wzone_cook_white_chef_coat.js';
import * as _w10cMod6 from '../wave10c_v2/c7_wzone_fish_boatman_coarse_smock.js';
import * as _w10cMod7 from '../wave10c_v2/c7_wzone_alch_multipocket_robe.js';
import * as _w10cMod8 from '../wave10c_v2/c7_wzone_forge_heatguard_shirt.js';
import * as _w10cMod9 from '../wave10c_v2/c7_wzone_cook_double_button_apron.js';
import * as _w10cMod10 from '../wave10c_v2/c7_wzone_forge_oxhide_apron.js';
import * as _w10cMod11 from '../wave10c_v2/c7_wzone_farm_straw_sunhat.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c7_wzone_fish_tungoil_slicker: _w10cMod0,
  c7_wzone_farm_mudguard_puttees: _w10cMod1,
  c7_wzone_forge_miner_canvas_suit: _w10cMod2,
  c7_wzone_trade_multibutton_clerk_vest: _w10cMod3,
  c7_wzone_alch_forager_light_tunic: _w10cMod4,
  c7_wzone_cook_white_chef_coat: _w10cMod5,
  c7_wzone_fish_boatman_coarse_smock: _w10cMod6,
  c7_wzone_alch_multipocket_robe: _w10cMod7,
  c7_wzone_forge_heatguard_shirt: _w10cMod8,
  c7_wzone_cook_double_button_apron: _w10cMod9,
  c7_wzone_forge_oxhide_apron: _w10cMod10,
  c7_wzone_farm_straw_sunhat: _w10cMod11,
});

import { applyWave15aV2Entries } from '../wave15a_v2/wire.js';
import * as _w15aMod0 from '../wave15a_v2/c7_wzone_farm_felt_shepherd_vest.js';
import * as _w15aMod1 from '../wave15a_v2/c7_wzone_alch_splashguard_bib.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c7_wzone_farm_felt_shepherd_vest: _w15aMod0,
  c7_wzone_alch_splashguard_bib: _w15aMod1,
});

import { applyWave15bGarments } from '../wave15b_v2/wire.js';
import * as _w15bMod0 from '../wave15b_v2/c7_wzone_farm_hemp_shirt.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c7_wzone_farm_hemp_shirt: _w15bMod0,
});

import { applyWave15cV2Entries } from '../wave15c_v2/wire.js';
import * as _w15cMod0 from '../wave15c_v2/c7_wzone_cook_cellar_dampcoat.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c7_wzone_cook_cellar_dampcoat: _w15cMod0,
});

export const LEGACY_WARDROBE_PACK_ENTRIES = applyWave15cV2Entries(
  applyWave15bGarments(
  applyWave15aV2Entries(
  applyWave10cV2Entries(
    applyWave9cV2Entries(
      [
        ...ZONE_ATLAS_NARRATIVE_ENTRIES,
        ...DAILY_WORKWEAR_GARMENT_ENTRIES,
      ],
      _WAVE9C_V2_OVERRIDES
    ),
    _WAVE10C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
);

if (DESCRIPTOR_METRICS_BY_ID.size !== LEGACY_WARDROBE_PACK_ENTRIES.length) {
  const knownIds = new Set(LEGACY_WARDROBE_PACK_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${LEGACY_WARDROBE_PACK_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: LEGACY_WARDROBE_PACK_ENTRIES,
  legacyWardrobeZoneIndex: LEGACY_WARDROBE_ZONE_INDEX,
  resolveGarmentRigidSoftZones,

  async load(scope = null) {
    const instances = Object.freeze(
      LEGACY_WARDROBE_PACK_ENTRIES.map((entry) => entry.createInstance())
    );
    const activeScope = scope && typeof scope === 'object' && !scope.disposed ? scope : null;
    let disposed = false;
    let cancelScope = null;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!activeScope || !activeScope.disposed)) {
        stop();
      }
    };
    if (activeScope && typeof activeScope.onDispose === 'function') {
      try {
        const cancel = activeScope.onDispose(() => {
          cancelScope = null;
          disposeLoaded();
        });
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    } else if (activeScope && typeof activeScope.trackDisposable === 'function') {
      try {
        _loadScopeSeq += 1;
        const tracked = activeScope.trackDisposable(
          () => {
            cancelScope = null;
            disposeLoaded();
          },
          {
            id: `pack_load_${PACK_ID}_${_loadScopeSeq}`,
            category: 'disposable',
          }
        );
        if (tracked && typeof tracked.release === 'function' && !disposed) {
          cancelScope = () => tracked.release();
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: LEGACY_WARDROBE_PACK_ENTRIES,
      instances,
      legacyWardrobeZoneIndex: LEGACY_WARDROBE_ZONE_INDEX,
      resolveGarmentRigidSoftZones,
      dispose: disposeLoaded,
      get disposed() {
        return disposed;
      },
    });
  },

  dispose() {},
});

export default pack;
