/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/index.js
 * Wave 8 Track C Round C9 / Voxel V3 Wave 04 Carbon-05 Lazy-Loadable Asset Pack:
 * `pack_c9_signature_relics_and_garments` (domain: 'wardrobe').
 *
 * Exports 32 heirloom signature garments & carved relics (`c9_sig_*`):
 *   - 20 Route C Signature Garments (`category: 'garment'`, including 4 V3 ceremonial capes/cloaks)
 *   - 12 V3 Mastercraft Carved Heirloom Relics (`category: 'relic'`, `voxelSizeMeters: 0.0055m`)
 *
 * Every entry provides top-level `i18nKey` & `i18nLoreKey`, complete `discoveryMeta`
 * compliant with `validateAssetDiscoveryMeta`, 26-neighbor Baked Vertex AO via
 * `VoxelCraftKernel`, and 6-BFS 0 floating voxels.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  SIG_SHARED_MATERIAL_KEYS,
  buildSignatureVisualHandle,
  parseDyeHex,
} from './signatureVoxelMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { SIGNATURE_GARMENT_SPECS } from './sculptorsSignatureGarments.js';
import { SIGNATURE_RELIC_SPECS } from './sculptorsSignatureRelics.js';
import { upgradeSignaturePart1Entry } from './mastercraftPart1.js';
import { MASTER, upgradeSignaturePart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p45Mod0 from './p5r_amber_beetle_band.js';
import * as _p45Mod1 from './p5r_chime_repeater_watch.js';
import * as _p45Mod2 from './p5r_colossus_bone_medal.js';
import * as _p45Mod3 from './p5r_copperanvil_warmjade.js';
import * as _p45Mod4 from './p5r_freeport_trade_emblem.js';
import * as _p45Mod5 from './p5r_frostgate_boneflute_charm.js';
import * as _p45Mod6 from './p5r_openwork_astral_watch.js';
import * as _p45Mod7 from './p5r_pioneer_iron_badge.js';
import * as _p45Mod8 from './p5r_silvermirror_moonstone.js';
import * as _p45Mod9 from './p5r_twin_conch_gold_band.js';
import * as _p45Mod10 from './p5r_veinsilver_signet_band.js';
import * as _p6fMod0 from './p6f_c9_sig_relic_tidal_silver_watch.js';

const PACK_ID = 'pack_c9_signature_relics_and_garments';
const EXPECTED_DECLARED_DRAW_CALLS = 2;
const MIN_DECLARED_PRIMITIVES = 18;
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const SIGNATURE_POLITY_IDS = Object.freeze([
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

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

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

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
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
    let lod0VertexCount = null;
    if (Object.prototype.hasOwnProperty.call(metrics, 'lod0')) {
      const lod0 = readOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`);
      if (!isPlainMetricsObject(lod0)) {
        throw new TypeError(`Invalid lod0 payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
      }
      assertCleanMetricsKeys(lod0, null, `${rowPath}.metrics.lod0`);
      lod0VertexCount = readNonNegativeMetricsInt(lod0, 'vertexCount', `${rowPath}.metrics.lod0.vertexCount`);
    }
    if (Object.prototype.hasOwnProperty.call(metrics, 'lod1')) {
      const lod1 = readOwnMetricsData(metrics, 'lod1', `${rowPath}.metrics.lod1`);
      if (!isPlainMetricsObject(lod1)) {
        throw new TypeError(`Invalid lod1 payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
      }
      assertCleanMetricsKeys(lod1, null, `${rowPath}.metrics.lod1`);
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

function getMeasuredSignatureMetrics(spec) {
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
  const isGarment = spec.category === 'garment';
  const maxVertices = isGarment ? 4200 : 3600;
  if (measured.declaredVertices < 1 || measured.declaredVertices > maxVertices) {
    throw new RangeError(
      `descriptorMetrics.json declaredVertices out of range for "${spec.id}": stored=${measured.declaredVertices}, expected 1..${maxVertices}`
    );
  }
  if (measured.lod0VertexCount !== null && measured.declaredVertices !== measured.lod0VertexCount) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${measured.lod0VertexCount}`
    );
  }
  const capPrimitives = isGarment ? 76 : 64;
  if (measured.declaredPrimitives < MIN_DECLARED_PRIMITIVES || measured.declaredPrimitives > capPrimitives) {
    throw new RangeError(
      `descriptorMetrics.json declaredPrimitives out of range for "${spec.id}": stored=${measured.declaredPrimitives}, expected ${MIN_DECLARED_PRIMITIVES}..${capPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
    );
  }
  return measured;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: Math.round(Math.sin(halfYaw) * 10000) / 10000,
            z: 0,
            w: Math.round(Math.cos(halfYaw) * 10000) / 10000,
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildRelicPedestalSockets(spec, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;
  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_exhibit_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_signature_heirloom_pedestal',
      approachLocal: makeSocketTransform(
        'relic_appraisal_pedestal_approach',
        { x: 0, y: 0, z: frontZ + 0.6 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_appraisal_pedestal',
        { x: 0, y: centerY, z: frontZ + 0.05 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'relic_appraisal_pedestal_exit',
        { x: 0, y: 0, z: frontZ + 0.8 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.85,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function buildSignatureHybridRenderHints(spec) {
  const cs = spec.clothSpec;
  const dyeChannels = Object.freeze({
    primary: true,
    secondary: true,
    hardwareFixed: true,
  });

  const dualDyeMask = Object.freeze({
    primaryChannel: true,
    secondaryChannel: true,
    fixedHardwareTrim: true,
    primaryZoneLabel: cs.primaryZoneLabel,
    secondaryZoneLabel: cs.secondaryZoneLabel,
  });

  const softClothZones = Object.freeze([
    Object.freeze({
      zoneId: cs.clothZone,
      anchorBoneId: cs.anchorBone,
      colliderProxyType: 'obb_chain',
      swingWeightRange: Object.freeze([0.16, 0.94]),
      stiffness: cs.stiffness,
      damping: cs.damping,
      windResponse: cs.windScale,
      collisionRadiusM: cs.collisionRadius,
    }),
  ]);

  return Object.freeze({
    mode: 'route_c_v2',
    routeVersion: 'route_c_v2',
    partArchetype: cs.partArchetype,
    detachablePart: true,
    colliderProxyType: 'obb_chain',
    anchorBone: cs.anchorBone,
    clothZone: cs.clothZone,
    stiffness: cs.stiffness,
    damping: cs.damping,
    windScale: cs.windScale,
    collisionRadius: cs.collisionRadius,
    maxSwingDeg: cs.maxSwingDeg,
    materialFinish: cs.materialFinish,
    dyeChannels,
    dualDyeMask,
    softClothZones,
    expressionBlendTags: Object.freeze(['noble_poise', 'wind_squint', 'neutral_ready']),
  });
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const isGarment = spec.category === 'garment';
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: isGarment ? 'signature_appearance' : 'armor_relic',
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `appsig_${spec.id}_v1`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    hybridProfileId: isGarment ? 'route_c_v2_cloth' : 'micro_voxel_heirloom_relic_v1',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createSignatureEntry(spec) {
  const isGarment = spec.category === 'garment';
  const i18nKey = `pack.c9.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.wardrobe.${spec.id}.lore`;
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);
  const measured = getMeasuredSignatureMetrics(spec);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: isGarment && spec.slot === 'cloak_backpiece' ? 148 : 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SIG_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SIG_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SIG_SHARED_MATERIAL_KEYS[1]]),
    ...(isGarment ? { canonicalBodyProfile: 'human_balanced_v1' } : {}),
  });

  const bounds = measured.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_volume`,
      kind: 'aabb',
      layerMask: isGarment ? 0 : 1,
      isTrigger: isGarment,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: isGarment ? `garment_${spec.slot}` : 'heirloom_relic_pedestal',
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: isGarment ? 84 : 72,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: isGarment ? 4200 : 3600,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys: SIG_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: measured.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  let garmentMeta = null;
  let hybridRenderHints = null;
  let interactionSockets = null;

  if (isGarment) {
    const cleanSecondaryId = spec.defaultSecondaryDyeId.trim().replace(/\s+/g, '_');
    const clearanceByRegion = {};
    for (const region of spec.bodyMask) {
      clearanceByRegion[region] = spec.shellOffsetMeters;
    }
    const dyeMaskChannels = Object.freeze({
      primaryChannel: spec.defaultPrimaryDyeId,
      secondaryChannel: cleanSecondaryId,
      fixedTrimChannel: SIG_SHARED_MATERIAL_KEYS[1],
    });
    garmentMeta = Object.freeze({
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
      defaultSecondaryDyeId: cleanSecondaryId,
      collectionId: 'c9_signature_heirloom_attire',
      acquisitionChannels: Object.freeze(['world_discovery_provenance', 'capital_grand_atelier']),
      iconRecipe,
    });
    hybridRenderHints = buildSignatureHybridRenderHints(spec);
  } else {
    interactionSockets = buildRelicPedestalSockets(spec, bounds);
  }

  const frozenSpec = Object.freeze({
    ...spec,
    discoveryMeta,
    hybridRenderHints,
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: spec.artifactCategory || 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: spec.rarityTier >= 4 ? 16 : spec.rarityTier === 3 ? 14 : 12,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未鉴识的${spec.name}`,
        maskedLoreZh: '封存于丝绒锦匣中的传世珍品，核验铭文与针脚落款后即可确认其出处。',
        apparentRarity: 'rare',
        disguisedStats: {
          category: spec.category,
          polityId: spec.polityId,
        },
        suspiciousAuraHintZh: '选材考究罕见，工艺细节严丝合缝',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: spec.alignmentAspect || 'blessed',
        trueRarity: spec.rarityTier >= 4 ? 'legendary' : 'epic',
        trueStats: {
          polityId: spec.polityId,
          rarityTier: spec.rarityTier,
          rewardCategory: discoveryMeta.rewardCategory,
          ...(isGarment ? { slot: spec.slot, shellLayer: spec.shellLayer } : {}),
        },
        passivePowers: [`c9_signature_${discoveryMeta.rewardCategory}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildSignatureVisualHandle(frozenSpec, grid, ctx);
  }

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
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
    discoveryMeta,
    createInstance,
    buildVisual,
  };

  if (isGarment) {
    descriptor.defaultPrimaryHex = spec.defaultPrimaryHex;
    descriptor.defaultSecondaryHex = spec.defaultSecondaryHex;
    descriptor.garmentMeta = garmentMeta;
    descriptor.hybridRenderHints = hybridRenderHints;
  } else {
    descriptor.interactionSockets = interactionSockets;
  }

  return upgradeSignaturePart2Entry(
    upgradeSignaturePart1Entry(
      Object.freeze(descriptor),
      spec,
      buildRelicPedestalSockets
    )
  );
}

export const SIGNATURE_GARMENT_ENTRIES = Object.freeze(
  SIGNATURE_GARMENT_SPECS.map((spec) => createSignatureEntry(spec))
);

export const SIGNATURE_RELIC_ENTRIES = Object.freeze(
  SIGNATURE_RELIC_SPECS.map((spec) => createSignatureEntry(spec))
);

export const SIGNATURE_PACK_ENTRIES = Object.freeze([
  ...SIGNATURE_GARMENT_ENTRIES,
  ...SIGNATURE_RELIC_ENTRIES,
]);

if (DESCRIPTOR_METRICS_BY_ID.size !== SIGNATURE_PACK_ENTRIES.length) {
  const knownIds = new Set(SIGNATURE_PACK_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${SIGNATURE_PACK_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

export { SIG_SHARED_MATERIAL_KEYS, parseDyeHex };

const activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  craftTier: MASTER,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: SIGNATURE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: SIGNATURE_PACK_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      SIGNATURE_PACK_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    let cancelHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      const fn = cancelHook;
      cancelHook = null;
      if (typeof fn === 'function' && (!scope || !scope.disposed)) {
        fn();
      }
    };

    activePackDisposers.add(disposeLoaded);
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      try {
        const cancel = scope.onDispose(() => {
          cancelHook = null;
          disposeLoaded();
        });
        if (typeof cancel === 'function' && !disposed) {
          cancelHook = cancel;
        }
      } catch (err) {
        activePackDisposers.delete(disposeLoaded);
        disposed = true;
        throw err;
      }
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: SIGNATURE_PACK_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of SIGNATURE_PACK_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const fn of Array.from(activePackDisposers)) {
      fn();
    }
    activePackDisposers.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c9_sig_relic_amber_beetle_band: Object.freeze({ mod: _p45Mod0, vs: 0.005, span: Object.freeze([60, 56, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.1125, y: 0.255, z: 0.1125 }) }) }),
  c9_sig_relic_chime_repeater_watch: Object.freeze({ mod: _p45Mod1, vs: 0.00625, span: Object.freeze([62, 54, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1531, y: 0.0, z: -0.1375 }), max: Object.freeze({ x: 0.1531, y: 0.275, z: 0.1375 }) }) }),
  c9_sig_relic_colossus_bone_medal: Object.freeze({ mod: _p45Mod2, vs: 0.007812, span: Object.freeze([48, 56, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1445, y: 0.0, z: -0.1133 }), max: Object.freeze({ x: 0.1445, y: 0.4219, z: 0.1133 }) }) }),
  c9_sig_relic_copperanvil_warmjade: Object.freeze({ mod: _p45Mod3, vs: 0.005, span: Object.freeze([64, 72, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.115, y: 0.0, z: -0.0475 }), max: Object.freeze({ x: 0.115, y: 0.36, z: 0.0475 }) }) }),
  c9_sig_relic_freeport_trade_emblem: Object.freeze({ mod: _p45Mod4, vs: 0.005, span: Object.freeze([60, 64, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.0775 }), max: Object.freeze({ x: 0.1125, y: 0.31, z: 0.0775 }) }) }),
  c9_sig_relic_frostgate_boneflute_charm: Object.freeze({ mod: _p45Mod5, vs: 0.00625, span: Object.freeze([68, 38, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1812, y: 0.0, z: -0.0531 }), max: Object.freeze({ x: 0.1812, y: 0.1625, z: 0.0531 }) }) }),
  c9_sig_relic_openwork_astral_watch: Object.freeze({ mod: _p45Mod6, vs: 0.007812, span: Object.freeze([48, 54, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1523, y: 0.0, z: -0.1055 }), max: Object.freeze({ x: 0.1523, y: 0.3828, z: 0.1055 }) }) }),
  c9_sig_relic_pioneer_iron_badge: Object.freeze({ mod: _p45Mod7, vs: 0.005, span: Object.freeze([60, 62, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.0775 }), max: Object.freeze({ x: 0.1125, y: 0.295, z: 0.0775 }) }) }),
  c9_sig_relic_silvermirror_moonstone: Object.freeze({ mod: _p45Mod8, vs: 0.005, span: Object.freeze([60, 72, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1025, y: 0.0, z: -0.0825 }), max: Object.freeze({ x: 0.1025, y: 0.285, z: 0.0825 }) }) }),
  c9_sig_relic_twin_conch_gold_band: Object.freeze({ mod: _p45Mod9, vs: 0.005, span: Object.freeze([56, 50, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1025, y: 0.0, z: -0.11 }), max: Object.freeze({ x: 0.1025, y: 0.21, z: 0.11 }) }) }),
  c9_sig_relic_veinsilver_signet_band: Object.freeze({ mod: _p45Mod10, vs: 0.005, span: Object.freeze([60, 54, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1075, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.1075, y: 0.245, z: 0.1075 }) }) }),
  c9_sig_relic_tidal_silver_watch: Object.freeze({ mod: _p6fMod0, vs: 0.008, span: Object.freeze([52, 48, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.176, y: 0, z: -0.1 }), max: Object.freeze({ x: 0.176, y: 0.352, z: 0.1 }) }) }),
});
import { applyWave11cV2Pack } from '../wave11c_v2/wire.js';
import * as _w11cMod0 from '../wave11c_v2/c9_sig_crown_whitebirch_silverleaf.js';
import * as _w11cMod1 from '../wave11c_v2/c9_sig_hat_dawncrest_gilded_shako.js';
import * as _w11cMod2 from '../wave11c_v2/c9_sig_hat_frostgate_antler_cap.js';
import * as _w11cMod3 from '../wave11c_v2/c9_sig_waist_compass_utility_sash.js';
import * as _w11cMod4 from '../wave11c_v2/c9_sig_waist_medal_honor_sash.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c9_sig_crown_whitebirch_silverleaf: _w11cMod0,
  c9_sig_hat_dawncrest_gilded_shako: _w11cMod1,
  c9_sig_hat_frostgate_antler_cap: _w11cMod2,
  c9_sig_waist_compass_utility_sash: _w11cMod3,
  c9_sig_waist_medal_honor_sash: _w11cMod4,
});
import { applyWave15aV2Pack } from '../wave15a_v2/wire.js';
import * as _w15aMod0 from '../wave15a_v2/c9_sig_cloak_silvermoon_feather.js';
import * as _w15aMod1 from '../wave15a_v2/c9_sig_cloak_deepcrystal_explorer.js';
import * as _w15aMod2 from '../wave15a_v2/c9_sig_upper_goldbuckle_forgemaster_robe.js';
import * as _w15aMod3 from '../wave15a_v2/c9_sig_upper_frontier_fur_huntcoat.js';
import * as _w15aMod4 from '../wave15a_v2/c9_sig_shawl_moondew_velvet.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c9_sig_cloak_silvermoon_feather: _w15aMod0,
  c9_sig_cloak_deepcrystal_explorer: _w15aMod1,
  c9_sig_upper_goldbuckle_forgemaster_robe: _w15aMod2,
  c9_sig_upper_frontier_fur_huntcoat: _w15aMod3,
  c9_sig_shawl_moondew_velvet: _w15aMod4,
});
import { applyWave15bV2Pack } from '../wave15b_v2/wire.js';
import * as _w15bMod0 from '../wave15b_v2/c9_sig_cape_captain_scarlet_broadcloth.js';
import * as _w15bMod1 from '../wave15b_v2/c9_sig_cape_frostwolf_boneplume.js';
import * as _w15bMod2 from '../wave15b_v2/c9_sig_upper_syndicate_tailcoat.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c9_sig_cape_captain_scarlet_broadcloth: _w15bMod0,
  c9_sig_cape_frostwolf_boneplume: _w15bMod1,
  c9_sig_upper_syndicate_tailcoat: _w15bMod2,
});
import { applyWave15cV2Pack } from '../wave15c_v2/wire.js';
import * as _w15cMod0 from '../wave15c_v2/c9_sig_cape_goldthread_star.js';
import * as _w15cMod1 from '../wave15c_v2/c9_sig_cloak_copperanvil_scales.js';
import * as _w15cMod2 from '../wave15c_v2/c9_sig_lower_forestweave_shimmer_skirt.js';
import * as _w15cMod3 from '../wave15c_v2/c9_sig_lower_wavecrest_pleated_skirt.js';
import * as _w15cMod4 from '../wave15c_v2/c9_sig_scarf_starlight_longwrap.js';
import * as _w15cMod5 from '../wave15c_v2/c9_sig_upper_dawncrest_regalia.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c9_sig_cape_goldthread_star: _w15cMod0,
  c9_sig_cloak_copperanvil_scales: _w15cMod1,
  c9_sig_lower_forestweave_shimmer_skirt: _w15cMod2,
  c9_sig_lower_wavecrest_pleated_skirt: _w15cMod3,
  c9_sig_scarf_starlight_longwrap: _w15cMod4,
  c9_sig_upper_dawncrest_regalia: _w15cMod5,
});
import { applyWave17bV2Pack } from '../wave17b_v2/wire.js';
import * as _w17bMod0 from '../wave17b_v2/c9_sig_face_copperanvil_visor_crest.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c9_sig_face_copperanvil_visor_crest: _w17bMod0,
});
export const pack = applyWave17bV2Pack(
  applyWave15cV2Pack(
  applyWave15bV2Pack(
  applyWave15aV2Pack(
  applyWave11cV2Pack(
    applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
    _WAVE11C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
),
  _WAVE17B_V2_OVERRIDES
);

export default pack;
