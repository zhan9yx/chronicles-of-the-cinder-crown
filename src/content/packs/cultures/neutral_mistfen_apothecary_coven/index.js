/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/index.js
 * Track C C3-08 / Wave 14 Carbon-05 雾沼百草药师结社全量 V3 精雕文化资产包：
 * `pack_c3_culture_mistfen_apothecary_coven`（整包 12 项跨品类雾沼结社资产 100% V3 升级）。
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  MISTFEN_CULTURE_ASSET_SPECS,
  MISTFEN_POLITY_ID,
  MISTFEN_SHARED_MATERIALS,
} from './mistfenCultureSpecs.js';
import {
  buildMistfenCulturalVisual,
} from './mistfenVoxelMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { MASTER, upgradeMistfenCultureEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_gourd_bamboo_hulusi_flute.js';
import * as _p3Mod1 from './p3w_wep_bitter_bamboo_herb_sickle_staff.js';
import * as _p3s2Mod0 from './p3b_c3_mf_bld_indigo_dyeworks_drying_pavilion.js';
import * as _p3s2Mod1 from './p3b_c3_mf_bld_stilted_bamboo_apothecary_hall.js';
import * as _p45Mod0 from './p5d_bamboo_tube_glutinous_lotus_rice.js';
import * as _p45Mod1 from './p5d_ginseng_cordyceps_turtle_broth.js';
import * as _p45Mod2 from './p5r_hundred_venom_bezoar_gourd.js';
import * as _w8aMod0 from './standalone/w8_atomic_c3_mf_furn_bamboo_mugwort_censer_screen.js';

const PACK_ID = 'pack_c3_culture_mistfen_apothecary_coven';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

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

function getMeasuredMistfenMetrics(spec) {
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
  if (measured.declaredVertices !== spec.declaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${spec.declaredVertices}`
    );
  }
  if (measured.declaredPrimitives !== spec.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${spec.declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== spec.declaredDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${spec.declaredDrawCalls}`
    );
  }
  return measured;
}

export const MISTFEN_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'BiomeAndLandformBase',
]);

function makeUnitYQuaternion(yawRad = 0) {
  if (Math.abs(yawRad) < 1e-8) {
    return IDENTITY_QUAT;
  }
  const half = yawRad * 0.5;
  const sy = Math.sin(half);
  const cy = Math.cos(half);
  const norm = Math.hypot(sy, cy) || 1;
  return Object.freeze({
    x: 0,
    y: sy / norm,
    z: 0,
    w: cy / norm,
  });
}

function makeSocketTransform(socketId, parentBoneId, position, yawRad = 0) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation: makeUnitYQuaternion(yawRad),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
  const r4 = (v) => Math.round(v * 10000) / 10000;
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: r4(minX), y: r4(minY), z: r4(minZ) }),
      max: Object.freeze({ x: r4(maxX), y: r4(maxY), z: r4(maxZ) }),
    }),
  });
}

function buildBuildingMetaAndColliders(spec, bounds, idxSeed) {
  const doorHalf = spec.doorClearWidthM * 0.5;
  const doorCx = spec.doorCenterX ?? 0;
  const wallT = spec.voxelSizeMeters;
  const frontZ = spec.doorPortalZ;
  const wallTopY = spec.primaryWallHeightM;

  const colliders = Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_back_wall`,
      spec.id,
      0,
      'exterior_wall_back',
      bounds.min.x + wallT,
      0,
      bounds.min.z + wallT,
      bounds.max.x - wallT,
      wallTopY,
      bounds.min.z + wallT * 2
    ),
    makeAabbCollider(
      `${spec.id}_col_left_wall`,
      spec.id,
      0,
      'exterior_wall_left',
      bounds.min.x + wallT,
      0,
      bounds.min.z + wallT,
      bounds.min.x + wallT * 2,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_right_wall`,
      spec.id,
      0,
      'exterior_wall_right',
      bounds.max.x - wallT * 2,
      0,
      bounds.min.z + wallT,
      bounds.max.x - wallT,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_front_left_pier`,
      spec.id,
      0,
      'exterior_wall_front_left',
      bounds.min.x + wallT,
      0,
      frontZ - wallT,
      doorCx - doorHalf,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_front_right_pier`,
      spec.id,
      0,
      'exterior_wall_front_right',
      doorCx + doorHalf,
      0,
      frontZ - wallT,
      bounds.max.x - wallT,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      doorCx - doorHalf,
      spec.doorClearHeightM,
      frontZ - wallT,
      doorCx + doorHalf,
      wallTopY,
      frontZ
    ),
  ]);

  const ownerNum = 9300 + idxSeed;
  const floors = [
    Object.freeze({
      id: ownerNum * 10 + 1,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: -0.25,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ];
  if (spec.stories >= 2) {
    floors.push(
      Object.freeze({
        id: ownerNum * 10 + 2,
        domainId: 0,
        floorId: 1,
        ownerId: ownerNum,
        bottomY: 3.0,
        topY: 3.25,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      }),
      Object.freeze({
        id: ownerNum * 10 + 3,
        domainId: 0,
        floorId: 0,
        ownerId: ownerNum,
        bottomY: 0,
        topY: 3.25,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 25,
        revision: 1,
      })
    );
  }

  const mainPortalId = `${spec.id}_portal_main`;
  const portals = Object.freeze([
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: doorCx, y: spec.doorClearHeightM * 0.5, z: frontZ }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.625, z: 0 }),
        halfExtents: Object.freeze({
          x: spec.primaryWidthM * 0.45,
          y: 1.625,
          z: spec.primaryDepthM * 0.45,
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4, 5]),
      adjacentPortals: Object.freeze([mainPortalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: spec.sculptKind,
    polityId: MISTFEN_POLITY_ID,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors: Object.freeze(floors),
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_entrance`,
      socketRole: 'building_main_entrance',
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_mistfen_hall',
      approachLocal: makeSocketTransform(
        'entrance_approach',
        'root',
        { x: doorCx, y: 0, z: frontZ + 0.95 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'entrance_contact',
        'root',
        { x: doorCx, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'entrance_exit',
        'root',
        { x: doorCx, y: 0, z: frontZ - 0.85 },
        Math.PI
      ),
      actorAnchor: 'root',
      approachRadius: 1.2,
      facingTolerance: 0.7,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_sock_herbal_counter`,
      socketRole: 'mistfen_apothecary_station',
      entityId: spec.id,
      floorId: 0,
      actionId: 'consult_mistfen_apothecary_station',
      approachLocal: makeSocketTransform(
        'station_approach',
        'root',
        { x: 0, y: 0, z: 1.0 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'station_contact',
        'root',
        { x: 0, y: 0.9, z: 0.35 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'station_exit',
        'root',
        { x: 0.6, y: 0, z: 1.1 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  return { buildingMeta, colliders, interactionSockets };
}

function buildAttachmentProfile(spec, colliders) {
  const a = spec.attachmentSpec;
  return Object.freeze({
    primarySocket: a.primarySocket,
    primaryGrip: makeSocketTransform(
      `${spec.id}_primary_grip`,
      a.primarySocket,
      a.primaryPos,
      a.primaryYawRad
    ),
    secondarySocket: a.secondarySocket,
    secondaryGrip: makeSocketTransform(
      `${spec.id}_secondary_grip`,
      a.secondarySocket,
      a.secondaryPos,
      a.secondaryYawRad
    ),
    stowSocket: a.stowSocket,
    stowGrip: makeSocketTransform(
      `${spec.id}_stow_grip`,
      a.stowSocket,
      a.stowPos,
      a.stowYawRad
    ),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...a.exclusiveChannels]),
  });
}

function createMistfenEntryDescriptor(spec, idxSeed) {
  const measured = getMeasuredMistfenMetrics(spec);
  const bounds = measured.bounds;
  const catCap = ASSET_BUDGETS[spec.category];
  const matKeys = MISTFEN_SHARED_MATERIALS[spec.category];

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([matKeys[0]]),
    secondaryMaterialIds: Object.freeze([matKeys[matKeys.length > 1 ? 1 : 0]]),
    fixedMaterialIds: Object.freeze([matKeys[matKeys.length - 1]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: spec.instanced ? 'instanced_micro_voxel' : 'greedy_micro_voxel',
    maxPrimitives: catCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: catCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: catCap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...matKeys]),
    instanced: Boolean(spec.instanced),
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  let colliders = Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_main`,
      spec.id,
      0,
      `${spec.category}_body`,
      bounds.min.x,
      bounds.min.y,
      bounds.min.z,
      bounds.max.x,
      bounds.max.y,
      bounds.max.z
    ),
  ]);

  let interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_interact`,
      socketRole: `${spec.category}_primary_interact`,
      entityId: spec.id,
      floorId: 0,
      actionId: `interact_${spec.category}`,
      approachLocal: makeSocketTransform(
        'approach',
        'root',
        { x: 0, y: 0, z: bounds.max.z + 0.6 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'contact',
        'root',
        { x: 0, y: Math.max(0.1, bounds.max.y * 0.5), z: bounds.max.z },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'exit',
        'root',
        { x: 0, y: 0, z: bounds.max.z + 0.8 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const extraFields = {};

  if (spec.category === 'building') {
    const bData = buildBuildingMetaAndColliders(spec, bounds, idxSeed);
    colliders = bData.colliders;
    interactionSockets = bData.interactionSockets;
    extraFields.allowSubmergedBelowZero = true;
    extraFields.buildingMeta = bData.buildingMeta;
  } else if (spec.category === 'furnishing') {
    extraFields.furnishingMeta = Object.freeze({
      functionalSlotType: spec.functionalSlotType,
      footprintW: spec.footprintW,
      footprintD: spec.footprintD,
      heightM: spec.heightM,
      requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
      colliders,
      interactionSockets,
      contributionSpec: spec.contributionSpec,
      iconRecipe,
    });
  } else if (spec.category === 'garment') {
    extraFields.garmentMeta = Object.freeze({
      ...spec.garmentSpec,
      iconRecipe,
    });
  } else if (spec.category === 'weapon_tool') {
    extraFields.attachmentProfile = buildAttachmentProfile(spec, colliders);
  }

  function createPolymorphicInstance() {
    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      const inst = new ArchitecturalMassingAndDecayBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        voxelSize: spec.voxelSizeMeters,
        stories: spec.stories,
        massingTopology: spec.massingTopology,
        primaryWidthM: spec.primaryWidthM,
        primaryDepthM: spec.primaryDepthM,
        primaryWallHeightM: spec.primaryWallHeightM,
        foundationSkirtDepthM: spec.foundationSkirtDepthM,
        defaultConditionGrade: 'weathered_commoner',
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'PlaceableInteriorFurnishingBase') {
      const inst = new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: spec.voxelSizeMeters,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
        contributionSpec: spec.contributionSpec,
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
      const inst = new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        ...spec.culinarySpec,
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'BiomeAndLandformBase') {
      const inst = new BiomeAndLandformBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        ...spec.biomeSpec,
        sampleElevationFn(wx, wz) {
          return Math.round((Math.sin(wx * 0.08) * Math.cos(wz * 0.08) * 1.4 + 2.6) * 1000) / 1000;
        },
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    // IsekaiRelicAndGuildArtifactBase（圣物、文化服饰、苦竹镰杖与紫竹葫芦丝）
    const relicCfg = spec.relicSpec || {
      artifactCategory: 'otherworld_hero_keepsake',
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未登记的${spec.name}`,
        maskedLoreZh: '带有浓厚雾沼百草药师结社工艺特征的器物，需经结社司药或公会核验铭印。',
        apparentRarity: 'common',
        disguisedStats: {
          weightKg: 1.0,
          buyPriceGp: Math.max(8, Math.round(spec.buyPriceGp * 0.5)),
          sellPriceGp: Math.max(5, Math.round(spec.sellPriceGp * 0.5)),
        },
        suspiciousAuraHintZh: '散发清苦的艾草与蓼蓝草木香气',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: {
          weightKg: 0.85,
          buyPriceGp: spec.buyPriceGp,
          sellPriceGp: spec.sellPriceGp,
          saveDc: 14,
        },
        passivePowers: ['百草熏染：对沼泽瘴气与虫蚁叮咬具备天然趋避之效'],
      },
    };

    const inst = new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      requiredGuildPlateRank: spec.requiredGuildPlateRank,
      appraisalDifficultyDc: spec.appraisalDifficultyDc,
      ...relicCfg,
    });
    inst.polityId = MISTFEN_POLITY_ID;
    if (extraFields.attachmentProfile) {
      inst.attachmentProfile = extraFields.attachmentProfile;
    }
    if (extraFields.garmentMeta) {
      inst.garmentMeta = extraFields.garmentMeta;
    }
    return inst;
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'cultures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    ...extraFields,
    createInstance: createPolymorphicInstance,
    buildVisual(ctx = {}) {
      return buildMistfenCulturalVisual(spec, ctx);
    },
  });
}

const MISTFEN_ENTRIES = Object.freeze(
  MISTFEN_CULTURE_ASSET_SPECS.map((spec, idx) =>
    upgradeMistfenCultureEntry(createMistfenEntryDescriptor(spec, idx + 1))
  )
);

if (DESCRIPTOR_METRICS_BY_ID.size !== MISTFEN_ENTRIES.length) {
  const knownIds = new Set(MISTFEN_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${MISTFEN_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const REGISTRY_METHOD_BY_BASE = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  BiomeAndLandformBase: 'registerBiome',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: 'cultures',
  polityIds: Object.freeze([MISTFEN_POLITY_ID]),
  baseClassesUsed: MISTFEN_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: MISTFEN_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      MISTFEN_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      try {
        const cancel = scope.onDispose(() => {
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
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: MISTFEN_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError(
        '[pack_c3_culture_mistfen_apothecary_coven] registerInto requires a valid WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of MISTFEN_ENTRIES) {
      const method = REGISTRY_METHOD_BY_BASE[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(
          `[pack_c3_culture_mistfen_apothecary_coven] Missing registry method "${method}" for ${entry.baseClass}`
        );
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },
});

export {
  MISTFEN_CULTURE_ASSET_SPECS,
  MISTFEN_POLITY_ID,
  MISTFEN_SHARED_MATERIALS,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c3_mf_inst_gourd_bamboo_hulusi_flute: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([96, 22, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.23, y: 0.0, z: -0.0475 }), max: Object.freeze({ x: 0.23, y: 0.095, z: 0.0475 }) }) }),
  c3_mf_wep_bitter_bamboo_herb_sickle_staff: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([56, 216, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.168, y: 1.688, z: 0.036 }) }) }),
  c3_mf_bld_indigo_dyeworks_drying_pavilion: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([140, 98, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0, y: 0.0, z: -4.5 }), max: Object.freeze({ x: 6.0, y: 8.8, z: 4.5 }) }), kineticParts: [], furnishingMeta: {"entryId": "c3_mf_bld_indigo_dyeworks_drying_pavilion", "stories": 1, "floors": 1, "isPureEmptyShell": true, "interactionSockets": [{"id": "sock_dyeworks_main_entrance", "kind": "door", "label": "步入蓼蓝植物染坊正门", "approachLocal": {"position": {"x": -2.4, "y": 0, "z": 4.7}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": -2.4, "y": 0, "z": 3.7}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": -2.4, "y": 0, "z": 2.7}, "yaw": 3.141592653589793}}, {"id": "sock_drying_pavilion_passage", "kind": "door", "label": "穿行至东侧苦竹晾布披屋", "approachLocal": {"position": {"x": -0.2, "y": 0, "z": 0.1}, "yaw": 1.5707963267948966}, "contactLocal": {"position": {"x": 0.6, "y": 0, "z": 0.1}, "yaw": 1.5707963267948966}, "exitLocal": {"position": {"x": 1.4, "y": 0, "z": 0.1}, "yaw": 1.5707963267948966}}, {"id": "sock_indigo_formula_board", "kind": "text", "label": "查阅三十六色草木染液配比木牌", "approachLocal": {"position": {"x": -3.9, "y": 0, "z": 4.6}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": -3.9, "y": 1.45, "z": 3.9}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": -3.9, "y": 0, "z": 4.9}, "yaw": 0}}, {"id": "sock_dye_boiling_station", "kind": "station", "label": "在青石灶台调配煎煮蓼蓝染液", "approachLocal": {"position": {"x": -3.4, "y": 0, "z": -0.9}, "yaw": 0}, "contactLocal": {"position": {"x": -3.8, "y": 0, "z": -1.5}, "yaw": 0}, "exitLocal": {"position": {"x": -3, "y": 0, "z": -0.7}, "yaw": 3.141592653589793}}, {"id": "sock_bluestone_rinse_trough", "kind": "water", "label": "在青石漂洗槽浸润漂洗染布", "approachLocal": {"position": {"x": 3, "y": 0, "z": -1.3}, "yaw": 0}, "contactLocal": {"position": {"x": 3, "y": 0.8, "z": -1.9}, "yaw": 0}, "exitLocal": {"position": {"x": 3, "y": 0, "z": -0.9}, "yaw": 3.141592653589793}}]} }),
  c3_mf_bld_stilted_bamboo_apothecary_hall: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([136, 116, 126]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4, y: 0.0, z: -4.95 }), max: Object.freeze({ x: 5.4, y: 11.6, z: 4.95 }) }), kineticParts: [{"node": "apothecary_herb_lantern", "mode": "rotate", "axis": [1, 0, 0], "pivot": [-0.7, 4.3, 3.5], "speed": 1.05, "amplitude": 0.14, "phase": 0.4, "description": "南门挑檐悬吊药香纸灯笼"}, {"node": "apothecary_distill_wheel", "mode": "rotate", "axis": [0, 0, 1], "pivot": [4, 2.5, -0.7], "speed": 0.9, "amplitude": 3.1416, "phase": 0, "description": "东翼蒸馏器青铜冷凝搅轮"}], furnishingMeta: {"category": "cultural_apothecary_hall", "interactionSockets": [{"id": "sock_south_bamboo_portal", "label": "南面苦竹拱门主入口", "approachLocal": {"position": {"x": -0.7, "y": 1.2, "z": 3.9}}, "contactLocal": {"position": {"x": -0.7, "y": 2.4, "z": 3.1}}, "exitLocal": {"position": {"x": -0.7, "y": 1.2, "z": 2.3}}}, {"id": "sock_decoction_furnace", "label": "东翼煎药炼丹药炉", "approachLocal": {"position": {"x": 4.1, "y": 1.2, "z": -0.9}}, "contactLocal": {"position": {"x": 4.1, "y": 2.1, "z": -1.5}}, "exitLocal": {"position": {"x": 4.1, "y": 1.2, "z": -0.7}}}, {"id": "sock_apothecary_counter", "label": "一楼百草堂问诊抓药柜台", "approachLocal": {"position": {"x": 0.2, "y": 1.2, "z": 0.3}}, "contactLocal": {"position": {"x": 0.2, "y": 2.2, "z": -0.5}}, "exitLocal": {"position": {"x": 0.2, "y": 1.2, "z": 0.5}}}, {"id": "sock_herb_lantern_control", "label": "南门药香灯笼悬梁开关", "part": "apothecary_herb_lantern", "approachLocal": {"position": {"x": -0.7, "y": 1.2, "z": 3.7}}, "contactLocal": {"position": {"x": -0.7, "y": 4, "z": 3.5}}, "exitLocal": {"position": {"x": -0.7, "y": 1.2, "z": 4}}}, {"id": "sock_distill_wheel_control", "label": "东翼青铜冷凝搅轮", "part": "apothecary_distill_wheel", "approachLocal": {"position": {"x": 3.6, "y": 1.2, "z": -0.5}}, "contactLocal": {"position": {"x": 4, "y": 2.5, "z": -0.7}}, "exitLocal": {"position": {"x": 3.4, "y": 1.2, "z": -0.3}}}]} }),
  c3_mf_dish_bamboo_tube_glutinous_lotus_rice: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 22, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.171, y: 0.096, z: 0.117 }) }) }),
  c3_mf_dish_ginseng_cordyceps_turtle_broth: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 30, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.159, y: 0.162, z: 0.111 }) }) }),
  c3_mf_relic_hundred_venom_bezoar_gourd: Object.freeze({ mod: _p45Mod2, vs: 0.014, span: Object.freeze([34, 48, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.161, y: 0.0, z: -0.161 }), max: Object.freeze({ x: 0.161, y: 0.672, z: 0.161 }) }) }),
  c3_mf_furn_bamboo_mugwort_censer_screen: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([82, 84, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.82, y: 0, z: -0.26 }), max: Object.freeze({ x: 0.82, y: 1.68, z: 0.26 }) }), interactionSockets: _w8aMod0.interactionSockets }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c3_mf_garment_reed_woven_rain_cape.js';
import * as _w10cMod1 from '../../wardrobe/wave10c_v2/c3_mf_garment_indigo_batik_herbalist_robe.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c3_mf_garment_reed_woven_rain_cape: _w10cMod0,
  c3_mf_garment_indigo_batik_herbalist_robe: _w10cMod1,
});
export const pack = applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES);

export default pack;
