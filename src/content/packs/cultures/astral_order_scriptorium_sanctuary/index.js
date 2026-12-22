/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/index.js
 * Track C Carbon Subagent C4-07 Phase-2 Cultural Expansion Pack:
 * `pack_c4_culture_astral_order_scriptorium_sanctuary`
 * (Starfall Astral Order Illuminated Scriptorium, Stratum-3 Starfall Resonator Enclave & Fallen-Star Crater, 12 assets).
 *
 * Covers 7 canonical PolymorphicBaseClasses:
 * 1. ArchitecturalMassingAndDecayBase (-2.5m courtyard_compound scriptorium, 6-BFS 0 floating)
 * 2. SubterraneanSparseEnclaveBase (-2.4m Stratum-3 hermitage vault, spacing >= 280m, density <= 0.25)
 * 3. PlaceableInteriorFurnishingBase (illuminated vellum copyist desk & octagonal star-sand clepsydra)
 * 4. IsekaiRelicAndGuildArtifactBase (2 dual-dye monastic garments + 2 unit-quaternion scepter/chimes)
 * 5. MonsterCulinaryIngredientAndDishBase (2 single-DrawCall monastic delicacies & herbal infusions)
 * 6. BiomeAndLandformBase (vitrified fallen-star impact crater & epochal calendar obelisk wonder)
 * 7. HiredNpcStaffContractBase (12 GP/day mud-gold star-chart cartographer scribe contract podium, 0 raw affinity leak)
 */

import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  HiredNpcStaffContractBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SubterraneanSparseEnclaveBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { SCRIPTORIUM_RECIPE_MAP } from './scriptoriumRecipes.js';
import { upgradeScriptoriumCultureEntry } from './mastercraftPart1.js';
import {
  SCRIPTORIUM_DUAL_MATERIAL_KEYS,
  SCRIPTORIUM_SINGLE_CULINARY_KEYS,
  buildGreedyScriptoriumGeometryData,
  buildScriptoriumVisualHandle,
} from './scriptoriumVoxelMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_osmanthus_crystal_mooncake_tray.js';
import * as _p2Mod1 from './at4_p2_c4_as_furn_meteor_sand_clepsydra_stand.js';
import * as _p3Mod0 from './p3w_inst_hanging_meteoric_tubular_chimes.js';
import * as _p3Mod1 from './p3w_wep_astrolabe_censer_flail_mace.js';
import * as _p3s2Mod0 from './p3b_c4_as_bld_celestial_sundial_scriptorium.js';
import * as _p3s2Mod1 from './p3b_c4_as_lab_starfall_resonator_vault.js';
import * as _p45Mod0 from './p5d_chamomile_star_anise_herbal_infusion.js';
import * as _p45Mod1 from './p5f_illuminated_vellum_copyist_desk.js';
import * as _p6aMod0 from './p6a_c4_as_staff_astral_cartographer_scribe.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c4_as_wonder_fallen_star_obelisk_crater.js';
export const PACK_ID = 'pack_c4_culture_astral_order_scriptorium_sanctuary';
export const PACK_DOMAIN = 'cultures';
export const POLITY_ID = 'neutral_astral_monastic_order';

const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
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

function getMeasuredScriptoriumMetrics(entryId, category, sharedMaterialKeys) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(entryId);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${entryId}" in ${PACK_ID}`);
  }
  const cap = ASSET_BUDGETS[category] || ASSET_BUDGETS.prop;
  if (measured.declaredVertices <= 0 || measured.declaredVertices > cap.maxVertices) {
    throw new RangeError(
      `descriptorMetrics.json declaredVertices out of range for "${entryId}": stored=${measured.declaredVertices}, max=${cap.maxVertices}`
    );
  }
  if (measured.declaredPrimitives <= 0 || measured.declaredPrimitives > cap.maxPrimitives) {
    throw new RangeError(
      `descriptorMetrics.json declaredPrimitives out of range for "${entryId}": stored=${measured.declaredPrimitives}, max=${cap.maxPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== sharedMaterialKeys.length || measured.declaredDrawCalls > cap.maxDrawCalls) {
    throw new RangeError(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${entryId}": stored=${measured.declaredDrawCalls}, expected=${sharedMaterialKeys.length}`
    );
  }
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: measured.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
  return { bounds: measured.bounds, budget };
}

export const ASTRAL_POLITY_IDS = Object.freeze([POLITY_ID]);

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'SubterraneanSparseEnclaveBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'BiomeAndLandformBase',
  'HiredNpcStaffContractBase',
]);

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function round4(n) {
  const v = Math.round(Number(n) * 1e4) / 1e4;
  return Object.is(v, -0) ? 0 : v;
}

export function eulerToUnitQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;

  return Object.freeze({
    x: round6(qx / len),
    y: round6(qy / len),
    z: round6(qz / len),
    w: round6(qw / len),
  });
}

function composeMat4(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  return Object.freeze([
    round6((1 - (yy + zz)) * scale.x),
    round6((xy + wz) * scale.x),
    round6((xz - wy) * scale.x),
    0,
    round6((xy - wz) * scale.y),
    round6((1 - (xx + zz)) * scale.y),
    round6((yz + wx) * scale.y),
    0,
    round6((xz + wy) * scale.z),
    round6((yz - wx) * scale.z),
    round6((1 - (xx + yy)) * scale.z),
    0,
    round6(pos.x),
    round6(pos.y),
    round6(pos.z),
    1,
  ]);
}

function makeSocketTransform(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: round4(pos.x),
    y: round4(pos.y),
    z: round4(pos.z),
  });
  const rotation = eulerToUnitQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix: composeMat4(position, rotation, scale),
  });
}

function makeInteractionSocket(
  entityId,
  suffix,
  actionId,
  approachPos,
  contactPos,
  exitPos,
  yawRad = Math.PI,
  actorAnchor = 'feet',
  floorId = 0
) {
  const id = `sock_${entityId}_${suffix}`;
  return Object.freeze({
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${id}_approach`, 'root', approachPos, [0, yawRad, 0]),
    contactLocal: makeSocketTransform(`${id}_contact`, 'root', contactPos, [0, yawRad, 0]),
    exitLocal: makeSocketTransform(`${id}_exit`, 'root', exitPos, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: 0.72,
    facingTolerance: 0.3,
    alignDuration: 0.24,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function makeAabbCollider(entityId, suffix, min, max, tag, floorId = 0, isTrigger = false) {
  return Object.freeze({
    id: `col_${entityId}_${suffix}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger,
    ownerId: entityId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: round4(min.x), y: round4(min.y), z: round4(min.z) }),
      max: Object.freeze({ x: round4(max.x), y: round4(max.y), z: round4(max.z) }),
    }),
  });
}

function makeIconRecipe(entityId, materialKeys = SCRIPTORIUM_DUAL_MATERIAL_KEYS, elevationDeg = 30) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg: 38,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([materialKeys[0]]),
    secondaryMaterialIds: Object.freeze([materialKeys[materialKeys.length - 1]]),
    fixedMaterialIds: Object.freeze([materialKeys[materialKeys.length - 1]]),
  });
}

function makeSplitBuildingWallColliders(entityId, bounds, foundationMinY, groundTopY, doorCenterX, frontWallZ, doorClearWidthM, wallTopY) {
  const halfDoor = doorClearWidthM * 0.5;
  return Object.freeze([
    makeAabbCollider(entityId, 'foundation_plinth', { x: bounds.min.x, y: foundationMinY, z: bounds.min.z }, { x: bounds.max.x, y: groundTopY, z: bounds.max.z }, 'foundation'),
    makeAabbCollider(entityId, 'north_wall', { x: bounds.min.x, y: groundTopY, z: bounds.min.z }, { x: bounds.max.x, y: wallTopY, z: bounds.min.z + 0.5 }, 'wall_north'),
    makeAabbCollider(entityId, 'west_wall', { x: bounds.min.x, y: groundTopY, z: bounds.min.z }, { x: bounds.min.x + 0.5, y: wallTopY, z: frontWallZ }, 'wall_west'),
    makeAabbCollider(entityId, 'east_wall', { x: bounds.max.x - 0.5, y: groundTopY, z: bounds.min.z }, { x: bounds.max.x, y: wallTopY, z: frontWallZ }, 'wall_east'),
    makeAabbCollider(entityId, 'south_wall_left', { x: bounds.min.x, y: groundTopY, z: frontWallZ - 0.5 }, { x: doorCenterX - halfDoor, y: wallTopY, z: frontWallZ }, 'wall_south_left'),
    makeAabbCollider(entityId, 'south_wall_right', { x: doorCenterX + halfDoor, y: groundTopY, z: frontWallZ - 0.5 }, { x: bounds.max.x, y: wallTopY, z: frontWallZ }, 'wall_south_right'),
  ]);
}

/* ============================================================================
 * 1. Courtyard Scriptorium Building (ArchitecturalMassingAndDecayBase, min.y: -2.5)
 * ========================================================================== */

function createSundialScriptoriumBuildingEntry() {
  const id = 'c4_as_bld_celestial_sundial_scriptorium';
  const name = '雪花白石日晷庭院泥金星历抄本院';
  const nameEn = 'Alabaster Sundial-Courtyard Illuminated Star-Almanac Scriptorium';
  const lore = '四合回廊围合的星陨修会泥金星历抄本院，前设雪花石尖拱门楼，东西两翼为采光柱廊抄经席，中庭安放黄铜赤道八角日晷，后殿高耸双层泥金藏卷大堂。';
  const tags = [
    'cultures',
    'neutral_astral_monastic_order',
    'building',
    'scriptorium',
    'courtyard_compound',
    'stepped_octagonal_armillary_frame',
  ];
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[id];

  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    id,
    'building',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const doorClearWidthM = 1.8;
  const doorClearHeightM = 2.75;
  const colliders = makeSplitBuildingWallColliders(id, bounds, -2.5, 0.25, 0.0, 3.75, doorClearWidthM, 6.25);

  const floors = Object.freeze([
    Object.freeze({
      id: 40710,
      domainId: 0,
      floorId: 0,
      ownerId: 4071,
      bottomY: -2.5,
      topY: 0.25,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 40711,
      domainId: 0,
      floorId: 1,
      ownerId: 4071,
      bottomY: 3.0,
      topY: 3.25,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `portal_${id}_gatehouse`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.625, z: 3.75 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0.25,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.75, z: 0 }),
        halfExtents: Object.freeze({ x: 4.0, y: 1.5, z: 3.6 }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: 'illuminated_scriptorium',
    polityId: POLITY_ID,
    stories: 2,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze([
    makeInteractionSocket(
      id,
      'courtyard_sundial',
      'read_courtyard_sundial',
      { x: 0, y: 0.25, z: 1.8 },
      { x: 0, y: 0.25, z: 1.1 },
      { x: 0, y: 0.25, z: 2.2 },
      Math.PI,
      'feet',
      0
    ),
  ]);

  const iconRecipe = makeIconRecipe(id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 28);



  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id,
        name,
        nameEn,
        lore,
        tags,
        icon: iconRecipe.recipeId,
        polityId: POLITY_ID,
        massingTopology: 'courtyard_compound',
        defaultConditionGrade: 'prosperous_dressed_stone',
        stories: 2,
        voxelSize: 0.12,
        primaryWidthM: 9.5,
        primaryDepthM: 9.0,
        primaryWallHeightM: 6.25,
        foundationSkirtDepthM: 2.5,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(id, recipeFn, ctx, 'building');
    },
  });
}

/* ============================================================================
 * 2. Stratum-3 Sparse Hermitage Enclave (SubterraneanSparseEnclaveBase, min.y: -2.4)
 * ========================================================================== */

function createStarfallResonatorVaultEntry() {
  const id = 'c4_as_lab_starfall_resonator_vault';
  const name = '地底第三层陨星碎晶静修飞地石殿';
  const nameEn = 'Stratum-3 Starfall Shard-Crystal Hermitage Vault Enclave';
  const lore = '构筑于地下第三层溶洞蓄水池石桥畔的星陨修会稀疏静修石殿，两米四深玄武岩防沉裙座四角嵌生天然陨星共鸣碎晶簇，供地底巡星隐士冥想补给。';
  const tags = [
    'cultures',
    'neutral_astral_monastic_order',
    'building',
    'subterranean_enclave',
    'stratum_3',
    'meteor_crystal',
  ];
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[id];

  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    id,
    'building',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const doorClearWidthM = 1.8;
  const doorClearHeightM = 2.64;
  const colliders = makeSplitBuildingWallColliders(id, bounds, -2.4, 0.24, 0.0, 2.4, doorClearWidthM, 5.28);

  const floors = Object.freeze([
    Object.freeze({
      id: 40720,
      domainId: 1,
      floorId: 0,
      ownerId: 4072,
      bottomY: -2.4,
      topY: 0.24,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 40721,
      domainId: 1,
      floorId: 1,
      ownerId: 4072,
      bottomY: 2.64,
      topY: 2.88,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `portal_${id}_cistern_arch`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.56, z: 2.4 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0.24,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.56, z: -0.24 }),
        halfExtents: Object.freeze({ x: 3.0, y: 1.32, z: 2.4 }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: 'subterranean_hermitage_enclave',
    polityId: POLITY_ID,
    stories: 2,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze([
    makeInteractionSocket(
      id,
      'vault_entry_bridge',
      'enter_subterranean_hermitage',
      { x: 0, y: 0.24, z: 3.6 },
      { x: 0, y: 0.24, z: 2.6 },
      { x: 0, y: 0.24, z: 4.1 },
      Math.PI,
      'feet',
      0
    ),
  ]);

  const iconRecipe = makeIconRecipe(id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 28);



  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'SubterraneanSparseEnclaveBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      const inst = new SubterraneanSparseEnclaveBase({
        id,
        name,
        nameEn,
        lore,
        tags,
        icon: iconRecipe.recipeId,
        subterraneanFactionId: 'sunken_crown_remnant_wardens',
        minEnclaveSpacingM: 295,
        coverageDensityRatioVsSurface: 0.21,
        strictSparsityBounds: true,
        targetStratumIndices: [3],
        causalInfrastructureType: 'karst_cistern_crossing',
        maxBuildingCount: 2,
        enclaveRadiusM: 36,
        tradeAndRestStations: [
          {
            stationId: `${id}_vellum_barter`,
            stationType: 'trade_counter',
            labelZh: '地底星图羊皮卷与碎晶补给台',
            localOffset: { x: 1.9, y: 0.24, z: 0.8 },
          },
          {
            stationId: `${id}_meditation_bunk`,
            stationType: 'rest_hearth_bunk',
            labelZh: '共鸣碎晶静思石榻与暖炉',
            localOffset: { x: -2.1, y: 0.24, z: -1.1 },
          },
          {
            stationId: `${id}_cistern_bridge`,
            stationType: 'karst_cistern_crossing',
            labelZh: '第三层溶洞清泉蓄水石桥',
            localOffset: { x: 0.0, y: 0.24, z: 3.4 },
          },
        ],
      });
      inst.polityId = POLITY_ID;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(id, recipeFn, ctx, 'building');
    },
  });
}

/* ============================================================================
 * 3 & 4. Scriptorium Furnishings (PlaceableInteriorFurnishingBase)
 * ========================================================================== */

function createScriptoriumFurnishingEntry(spec) {
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[spec.id];
  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    spec.id,
    'furnishing',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'body', bounds.min, bounds.max, spec.functionalSlotType),
  ]);

  const interactionSockets = Object.freeze(
    spec.sockets.map((s) =>
      makeInteractionSocket(
        spec.id,
        s.suffix,
        s.actionId,
        s.approachPos,
        s.contactPos,
        s.exitPos,
        s.yawRad,
        s.actorAnchor || 'feet',
        0
      )
    )
  );

  const iconRecipe = makeIconRecipe(spec.id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 30);
  const contributionSpec = Object.freeze({ ...spec.contributionSpec });

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets,
    contributionSpec,
    iconRecipe,
  });

  const buildVoxelMeshFn = (materials = null, voxelSize = budget.voxelSizeMeters, variantSeed = 0, entity = null) => {
    const collector = recipeFn({ sharedMaterials: materials, variantSeed });
    const meshData = buildGreedyScriptoriumGeometryData(collector, { assetId: spec.id, category: 'furnishing', variantSeed });
    return {
      furnishingId: entity?.id ?? spec.id,
      functionalSlotType: spec.functionalSlotType,
      voxelSizeM: voxelSize,
      isMicroVoxelConstruct: true,
      primitiveCount: meshData.primitiveCount,
      vertexCount: meshData.totalVertices,
      drawCalls: meshData.drawCalls,
      bounds: meshData.computedBounds,
      partTags: meshData.partTags,
    };
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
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
    furnishingMeta,
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: budget.voxelSizeMeters,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette: spec.voxelPalette,
        buildVoxelMeshFn,
      });
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(spec.id, recipeFn, ctx, 'furnishing');
    },
  });
}

/* ============================================================================
 * 5 & 6. Monastic Garments (IsekaiRelicAndGuildArtifactBase, category: 'garment')
 * ========================================================================== */

function createScriptoriumGarmentEntry(spec) {
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[spec.id];
  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    spec.id,
    'garment',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'garment_shell', bounds.min, bounds.max, spec.slot, 0, true),
  ]);

  const iconRecipe = makeIconRecipe(spec.id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 24);

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze({ ...spec.clearanceByRegion }),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'astral_scriptorium_sanctuary',
    acquisitionChannels: Object.freeze(['scriptorium_vestry', 'royal_tailor_guild']),
    iconRecipe,
  });



  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: PACK_DOMAIN,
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
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 13,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '衣料经星泉冷水漂洗定型，鉴定后可辨识星陨抄本院秘银星绣真迹。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: 0.9 },
          suspiciousAuraHintZh: '银线刺绣在暗处折射出微弱北极星芒',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: spec.trueStats,
          passivePowers: spec.passivePowers,
          otherworldInscriptionZh: '执笔录星，缄默守真',
        },
      });
      inst.polityId = POLITY_ID;
      inst.garmentMeta = garmentMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(spec.id, recipeFn, ctx, 'garment');
    },
  });
}

/* ============================================================================
 * 7 & 8. Scepter Mace & Tubular Chimes (IsekaiRelicAndGuildArtifactBase, category: 'weapon_tool')
 * ========================================================================== */

function createScriptoriumWeaponOrInstrumentEntry(spec) {
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[spec.id];
  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    spec.id,
    'weapon_tool',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'item_body', bounds.min, bounds.max, 'weapon_tool'),
  ]);

  const primaryGrip = makeSocketTransform(
    `${spec.id}_primary_grip`,
    spec.primaryBone,
    spec.primaryGripPos,
    spec.primaryGripEuler
  );
  const stowGrip = makeSocketTransform(
    `${spec.id}_stow_grip`,
    spec.stowBone,
    spec.stowGripPos,
    spec.stowGripEuler
  );

  const rawProfile = {
    primarySocket: spec.primarySocket,
    primaryGrip,
    stowSocket: spec.stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...spec.exclusiveChannels]),
  };

  if (spec.secondarySocket) {
    rawProfile.secondarySocket = spec.secondarySocket;
    rawProfile.secondaryGrip = makeSocketTransform(
      `${spec.id}_secondary_grip`,
      spec.secondaryBone,
      spec.secondaryGripPos,
      spec.secondaryGripEuler
    );
  }

  const attachmentProfile = Object.freeze(rawProfile);
  const gripSockets = Object.freeze(
    [primaryGrip, rawProfile.secondaryGrip, stowGrip].filter(Boolean)
  );
  const iconRecipe = makeIconRecipe(spec.id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 26);



  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    gripSockets,
    attachmentProfile,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 15,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '器身铭刻星陨抄本院晚课律吕与星辰铭文，经鉴定可激发神圣星辉谐振。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: spec.weightKg },
          suspiciousAuraHintZh: '挥动或轻击时散发出安神檀香与清越星铁共鸣',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: spec.trueStats,
          passivePowers: spec.passivePowers,
          otherworldInscriptionZh: spec.inscriptionZh,
        },
      });
      inst.polityId = POLITY_ID;
      inst.attachmentProfile = attachmentProfile;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(spec.id, recipeFn, ctx, 'weapon_tool');
    },
  });
}

/* ============================================================================
 * 9 & 10. Refectory Delicacies (MonsterCulinaryIngredientAndDishBase, drawCalls: 1)
 * ========================================================================== */

function createScriptoriumCulinaryEntry(spec) {
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[spec.id];
  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    spec.id,
    'dish_tableware',
    SCRIPTORIUM_SINGLE_CULINARY_KEYS
  );

  const colliders = Object.freeze([
    makeAabbCollider(spec.id, 'dish_body', bounds.min, bounds.max, 'dish_tableware'),
  ]);

  const iconRecipe = makeIconRecipe(spec.id, SCRIPTORIUM_SINGLE_CULINARY_KEYS, 34);



  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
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
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        entryKind: 'dish',
        sourceMonsterIds: spec.sourceMonsterIds,
        anatomicalPartId: spec.anatomicalPartId,
        prepRequirements: spec.prepRequirements,
        cookwareAndHeatSpec: spec.cookwareAndHeatSpec,
        nutritionAndBuffs: spec.nutritionAndBuffs,
        companionTastingHooks: spec.companionTastingHooks,
        defaultTastingLineZh: spec.defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(spec.id, recipeFn, ctx, 'dish_tableware');
    },
  });
}

/* ============================================================================
 * 11. Landform Wonder (BiomeAndLandformBase) & 12. Scribe Staff Contract (HiredNpcStaffContractBase)
 * ========================================================================== */

function createFallenStarObeliskCraterWonderEntry() {
  const id = 'c4_as_wonder_fallen_star_obelisk_crater';
  const name = '古陨星坠落琉璃环坑与星历方尖碑奇观';
  const nameEn = 'Ancient Fallen-Star Vitrified Crater and Calendar Obelisk Wonder';
  const lore = '远古星陨冲击高原岩床烧结而成的阶梯八角青琉璃环坑，坑底熔融玻璃层中央耸立先代修会镌刻泥金纪元星历的雪花白石方尖碑与黄铜浑天赤纬箍。';
  const tags = [
    'cultures',
    'neutral_astral_monastic_order',
    'biome_wonder',
    'meteor_crater',
    'obelisk',
    'stepped_octagonal_armillary_frame',
  ];
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[id];

  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    id,
    'biome_wonder',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const colliders = Object.freeze([
    makeAabbCollider(id, 'crater_obelisk_core', { x: -1.25, y: 0, z: -1.25 }, { x: 1.25, y: 8.0, z: 1.25 }, 'biome_wonder'),
  ]);

  const iconRecipe = makeIconRecipe(id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 30);



  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'biome_wonder',
    domain: PACK_DOMAIN,
    baseClass: 'BiomeAndLandformBase',
    tags: Object.freeze(tags),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new BiomeAndLandformBase({
        id,
        name,
        nameEn,
        lore,
        tags,
        icon: iconRecipe.recipeId,
        biomeKey: 'starfall_vitrified_crater_highland',
        elevationRange: [12.0, 38.0],
        moistureRange: [0.22, 0.48],
        temperatureRange: [0.15, 0.42],
        topTurfPalette: [0x595e6e, 0x757b8f, 0xcbc8be],
        subSoilPalette: [0x3e424e, 0x454957],
        cliffStrataPalette: [0x4b505e, 0xc9a34e, 0xbae6fd],
        weatherPreference: 'zenith_meteor_mana_curtain',
        ambientMood: 'sacred_mystery',
        floraTypes: ['zenith_frost_camellia', 'starlight_edelweiss'],
        sampleElevationFn(wx, wz) {
          const r = Math.hypot(Number(wx) || 0, Number(wz) || 0);
          if (r < 1.4) {
            return round4(2.4 - r * 0.6);
          }
          if (r < 3.2) {
            return -0.65;
          }
          if (r < 4.4) {
            return round4(1.15 - Math.abs(r - 3.8) * 1.2);
          }
          return 0;
        },
        stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
          if (painter && typeof painter.stampBox === 'function') {
            painter.stampBox(wx - 1, wy, wz - 1, wx + 1, wy + 8, wz + 1, 0xe6e4dd, variantSeed);
          }
          return { wonderId: id, stampedAt: { x: wx, y: wy, z: wz }, variantSeed };
        },
      });
      inst.polityId = POLITY_ID;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(id, recipeFn, ctx, 'biome_wonder');
    },
  });
}

function createAstralCartographerScribeStaffEntry() {
  const id = 'c4_as_staff_astral_cartographer_scribe';
  const name = '星陨修会泥金星图抄本师雇佣契约台';
  const nameEn = 'Astral Order Illuminated Star-Chart Cartographer Scribe Contract Desk';
  const lore = '立于修会外院执事厅的胡桃木镶金雇佣契约签押台，台面展平盖有朱红火漆与黄铜星盘印鉴的泥金抄本师聘书，日薪十二金币，交情深厚时免押减薪。';
  const tags = [
    'cultures',
    'neutral_astral_monastic_order',
    'prop',
    'staff_contract',
    'cartographer_scribe',
  ];
  const recipeFn = SCRIPTORIUM_RECIPE_MAP[id];

  const { bounds, budget } = getMeasuredScriptoriumMetrics(
    id,
    'prop',
    SCRIPTORIUM_DUAL_MATERIAL_KEYS
  );

  const colliders = Object.freeze([
    makeAabbCollider(id, 'contract_podium', bounds.min, bounds.max, 'prop'),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket(
      id,
      'sign_scribe_charter',
      'review_staff_contract',
      { x: 0, y: 0, z: 0.78 },
      { x: 0, y: 0, z: 0.5 },
      { x: 0, y: 0, z: 0.9 },
      Math.PI,
      'feet',
      0
    ),
  ]);

  const iconRecipe = makeIconRecipe(id, SCRIPTORIUM_DUAL_MATERIAL_KEYS, 28);



  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'prop',
    domain: PACK_DOMAIN,
    baseClass: 'HiredNpcStaffContractBase',
    tags: Object.freeze(tags),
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
    createInstance() {
      const inst = new HiredNpcStaffContractBase({
        id,
        name,
        nameEn,
        lore,
        tags,
        icon: iconRecipe.recipeId,
        staffRole: 'artisan',
        npcActorId: 'npc_astral_scribe_brother_caelum',
        baseDailyWageGp: 12,
        baseHiringDepositGp: 36,
        strictWageBounds: true,
        requiredFurnishingSlotType: 'workbench_anvil',
        shiftScheduleSpec: {
          shiftStartHour: 8,
          shiftEndHour: 19,
          mealBreakHour: 12,
          weeklyRestDayIndex: 6,
          skillProficiencyTier: 4,
        },
      });
      inst.polityId = POLITY_ID;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildScriptoriumVisualHandle(id, recipeFn, ctx, 'prop');
    },
  });
}

/* ============================================================================
 * Assemble Exact 12 Entries for pack_c4_culture_astral_order_scriptorium_sanctuary
 * ========================================================================== */

export const SCRIPTORIUM_CULTURE_ENTRIES = Object.freeze(
  [
  // 1. Courtyard Scriptorium Building
  createSundialScriptoriumBuildingEntry(),

  // 2. Stratum-3 Sparse Hermitage Enclave
  createStarfallResonatorVaultEntry(),

  // 3. Furnishing - Copyist Desk (workbench_anvil, 2x1)
  createScriptoriumFurnishingEntry({
    id: 'c4_as_furn_illuminated_vellum_copyist_desk',
    name: '斜板羽毛笔金箔泥金抄经案',
    nameEn: 'Sloped Quill and Gold-Leaf Illumination Copyist Desk',
    lore: '专为泥金画师设计的倾斜胡桃木抄经桌，下设歇脚横枨与带黄铜拉手的金箔颜料抽屉，斜案摊开绘有青金石星图与泥金首字母的羊皮典籍，旁插白鹅毛笔。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'furnishing',
      'workbench_anvil',
      'copyist_desk',
    ],
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.26,
    purchaseCostGp: 176,
    voxelPalette: { primaryHex: 0x695447, secondaryHex: 0x4d3e35, accentHex: 0xd9ad4e, emissiveHex: 0xeee3ba },
    boundsMin: { x: -0.66, z: -0.3 },
    boundsMax: { x: 0.66, z: 0.3 },
    declaredPrimitives: 16,
    declaredVertices: 436,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 2,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 1.4,
    },
    sockets: [
      {
        suffix: 'illuminate_folio_front',
        actionId: 'scribe_illuminated_codex',
        approachPos: { x: 0, y: 0, z: 0.9 },
        contactPos: { x: 0, y: 0, z: 0.58 },
        exitPos: { x: 0, y: 0, z: 1.04 },
        yawRad: Math.PI,
      },
    ],
  }),

  // 4. Furnishing - Star-Sand Clepsydra Stand (display_shelf, 1x1)
  createScriptoriumFurnishingEntry({
    id: 'c4_as_furn_meteor_sand_clepsydra_stand',
    name: '阶梯八角黄铜星砂计时沙漏座',
    nameEn: 'Stepped Octagonal Brass Star-Sand Hourglass Stand',
    lore: '抄本院与观星台校定恒星时的精密立式计时器，雪花石底座上架四根黄铜立柱与八角铜腰箍，上下两只阶梯八角陨星琉璃瓶内流淌着微泛金芒的陨星辰砂。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'furnishing',
      'display_shelf',
      'clepsydra_hourglass',
      'stepped_octagonal_armillary_frame',
    ],
    functionalSlotType: 'display_shelf',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.56,
    purchaseCostGp: 148,
    voxelPalette: { primaryHex: 0xc9a34e, secondaryHex: 0xe6e4dd, accentHex: 0xbae6fd, emissiveHex: 0xffe89e },
    boundsMin: { x: -0.3, z: -0.3 },
    boundsMax: { x: 0.3, z: 0.3 },
    declaredPrimitives: 19,
    declaredVertices: 664,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 2,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 2.8,
    },
    sockets: [
      {
        suffix: 'flip_hourglass_front',
        actionId: 'inspect_display_goods',
        approachPos: { x: 0, y: 0, z: 0.76 },
        contactPos: { x: 0, y: 0, z: 0.52 },
        exitPos: { x: 0, y: 0, z: 0.88 },
        yawRad: Math.PI,
      },
    ],
  }),

  // 5. Garment - headwear_hat (shellLayer 2, shellOffsetMeters 0.024)
  createScriptoriumGarmentEntry({
    id: 'c4_as_garment_silver_thread_monastic_cowl',
    name: '银星刺绣静思修士兜帽肩披',
    nameEn: 'Silver-Star Embroidered Contemplative Monastic Cowl',
    lore: '抄本院守静修士在寒夜校勘星历时披戴的连肩尖顶兜帽，外层深靛细绒隔绝穿堂寒风，帽檐内衬雪白银丝滚边，领口与额前固定秘银北极星扣针。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'garment',
      'headwear_hat',
      'monastic_cowl',
    ],
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    voxelSizeMeters: 0.025,
    bodyMask: ['NECK', 'CHEST', 'BACK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck', 'chest'],
    clearanceByRegion: {
      NECK: 0.024,
      CHEST: 0.024,
      BACK: 0.024,
    },
    incompatibleTags: ['tall_plumed_greathelm'],
    defaultPrimaryDyeId: 'dye_astral_midnight_indigo',
    defaultSecondaryDyeId: 'dye_starlight_silver_silk',
    requiredGuildPlateRank: 'D',
    maskedNameZh: '领口缀银星扣的深靛连肩兜帽',
    trueStats: { wisdomCheckBonus: 1, coldResistanceMinor: true },
    passivePowers: ['silent_scriptorium_concentration'],
    boundsMin: { x: -0.2, z: -0.175 },
    boundsMax: { x: 0.2, y: 0.4, z: 0.175 },
    declaredPrimitives: 9,
    declaredVertices: 372,
  }),

  // 6. Garment - lower_outfit (shellLayer 2, shellOffsetMeters 0.022)
  createScriptoriumGarmentEntry({
    id: 'c4_as_garment_pleated_midnight_tabard_skirt',
    name: '深靛星图百褶修道下裳',
    nameEn: 'Midnight-Indigo Star-Chart Pleated Monastic Lower Skirt',
    lore: '便于盘膝静坐与登高观星的分腿百褶修道下裳，前后垂落象牙白泥金星图绶片，腰间束以八角黄铜星盘带扣，衣摆暗缀黄铜铅锤以防山风掀动。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'garment',
      'lower_outfit',
      'monastic_skirt',
    ],
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.022,
    voxelSizeMeters: 0.03,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    clearanceByRegion: {
      PELVIS: 0.022,
      THIGH_L: 0.022,
      THIGH_R: 0.022,
      SHIN_L: 0.022,
      SHIN_R: 0.022,
    },
    incompatibleTags: [],
    defaultPrimaryDyeId: 'dye_astral_midnight_indigo',
    defaultSecondaryDyeId: 'dye_vellum_gold_brocade',
    requiredGuildPlateRank: 'D',
    maskedNameZh: '垂有星纹白绶带的深靛百褶裙裤',
    trueStats: { acBonus: 1, stealthSilentStepBonus: 1 },
    passivePowers: ['windproof_plumb_hem'],
    boundsMin: { x: -0.18, z: -0.15 },
    boundsMax: { x: 0.18, y: 0.66, z: 0.18 },
    declaredPrimitives: 9,
    declaredVertices: 424,
  }),

  // 7. Weapon - grip.R, stow belt.R
  createScriptoriumWeaponOrInstrumentEntry({
    id: 'c4_as_wep_astrolabe_censer_flail_mace',
    name: '黄铜八角浑天香炉权杖锤',
    nameEn: 'Brass Octagonal-Armillary Censer Scepter Mace',
    lore: '修会护院司礼牧师执掌的礼仪兼防身重器，胡桃木包靛皮短柄顶端耸立镂空阶梯八角黄铜浑天香炉锤首，炉芯长燃安神星辰龙脑香炭，重击时迸发圣洁光焰。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'weapon_tool',
      'mace',
      'censer_scepter',
      'stepped_octagonal_armillary_frame',
    ],
    primarySocket: 'grip.R',
    primaryBone: 'hand.R',
    primaryGripPos: { x: 0, y: 0.28, z: 0 },
    primaryGripEuler: [0, 0, 0],
    stowSocket: 'belt.R',
    stowBone: 'pelvis',
    stowGripPos: { x: 0.18, y: -0.06, z: 0.02 },
    stowGripEuler: [0.26, 0, -1.570796],
    exclusiveChannels: ['HAND_R'],
    requiredGuildPlateRank: 'C',
    weightKg: 2.6,
    maskedNameZh: '散发清冽檀香的八角黄铜镂空锤杖',
    trueStats: {
      handedness: 'one_handed',
      damageDice: '1d6',
      damageType: 'bludgeoning',
      bonusRadiantDamage: '1d4',
      enchantmentBonus: 2,
    },
    passivePowers: ['astral_censer_purifying_ward', 'incense_undead_deterrence'],
    inscriptionZh: '香云净秽，星锤镇邪',
    boundsMin: { x: -0.1, z: -0.1 },
    boundsMax: { x: 0.1, y: 0.85, z: 0.1 },
    declaredPrimitives: 16,
    declaredVertices: 552,
  }),

  // 8. Musical Instrument - grip.L + grip.R, stow back.low
  createScriptoriumWeaponOrInstrumentEntry({
    id: 'c4_as_inst_hanging_meteoric_tubular_chimes',
    name: '便携银架陨铁七音编钟管琴',
    nameEn: 'Portable Silver-Frame Seven-Tone Meteoric Tubular Chimes',
    lore: '胡桃木底座支起双立柱秘银星拱架，横梁垂挂七根按天球七曜音律精密截断的陨铁秘银合金方管，配双柄黄铜小槌，奏响时泛音悠远可平息狂躁心魔。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'weapon_tool',
      'instrument',
      'tubular_chimes',
    ],
    primarySocket: 'grip.L',
    primaryBone: 'hand.L',
    primaryGripPos: { x: -0.2, y: 0.2, z: 0 },
    primaryGripEuler: [0, 0, 0],
    secondarySocket: 'grip.R',
    secondaryBone: 'hand.R',
    secondaryGripPos: { x: 0.14, y: 0.24, z: 0.04 },
    secondaryGripEuler: [0.15, 0, 0],
    stowSocket: 'back.low',
    stowBone: 'spine',
    stowGripPos: { x: 0, y: 0.22, z: -0.15 },
    stowGripEuler: [0, 0, 0.22],
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    requiredGuildPlateRank: 'B',
    weightKg: 3.8,
    maskedNameZh: '悬有七根长短银黑方管的便携木银琴架',
    trueStats: {
      instrumentFamily: 'percussion_tubular_chimes',
      bardicPerformanceBonus: 3,
      enchantmentBonus: 2,
    },
    passivePowers: ['seven_spheres_harmonic_ward', 'clarity_overtone_pulse'],
    inscriptionZh: '七曜同律，万籁俱清',
    boundsMin: { x: -0.25, z: -0.1 },
    boundsMax: { x: 0.25, y: 0.5, z: 0.1 },
    declaredPrimitives: 16,
    declaredVertices: 432,
  }),

  // 9. Refectory Delicacy 1 (single draw call)
  createScriptoriumCulinaryEntry({
    id: 'c4_as_dish_osmanthus_crystal_mooncake_tray',
    name: '靛蓝星盘桂花冰皮星纹月饼',
    nameEn: 'Indigo Star-Tray of Osmanthus Snow-Skin Constellation Mooncakes',
    lore: '中秋与流星夜抄本院斋堂特供茶点，描金边深靛八角星瓷盘上交错摆列四枚压印二十八宿星纹的冰皮与酥皮月饼，顶淋金桂蜜露，附小巧黄铜点心叉。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'dish_tableware',
      'pastry',
      'mooncake',
      'octagonal_platter',
    ],
    boundsMin: { x: -0.2, z: -0.2 },
    boundsMax: { x: 0.2, y: 0.175, z: 0.2 },
    declaredPrimitives: 15,
    declaredVertices: 476,
    sourceMonsterIds: ['flora_starfall_osmanthus_nectar'],
    anatomicalPartId: 'chilled_glutinous_lotus_paste',
    prepRequirements: [
      {
        stepId: 'sift_snow_rice_flour_chill',
        method: 'detoxify',
        labelZh: '细筛熟粉蒸皮剔净金桂花梗',
        checkSkill: '巧手',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'raw_dough_bitter_stem',
        failureDescZh: '粉皮夹生粘牙且混有苦涩花梗',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'stone_oven',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 16,
      requiredIngredients: [
        { ingredientId: 'glutinous_snow_flour', qty: 2 },
        { ingredientId: 'white_lotus_paste', qty: 2 },
      ],
      optionalSeasonings: ['golden_osmanthus_honey', 'pine_nuts'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 620,
      satietyRestore: 48,
      hpRestore: 16,
      manaRestore: 28,
      durationMinutes: 60,
      statModifiers: { INT: 1, CHA: 1 },
      resistancesGranted: ['radiant'],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c4_as_crystal_mooncake',
      wellFedBuffNameZh: '星纹冰皮月饼清辉',
    },
    companionTastingHooks: {
      comp_halfling_scout: {
        rating: 'love',
        lineZh: '冰皮软糯凉丝丝的，咬开全是桂花莲蓉香，盘子上的星纹都舍不得弄乱！',
        dubiousLineZh: '唔，外皮没蒸熟，粘在牙齿上啃不动。',
        moraleDelta: 9,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '冰皮清凉微弹，烘皮酥香掉渣，桂花蜜香与绵密莲蓉相得益彰。',
  }),

  // 10. Refectory Delicacy 2 (single draw call)
  createScriptoriumCulinaryEntry({
    id: 'c4_as_dish_chamomile_star_anise_herbal_infusion',
    name: '白玉盖碗洋甘菊雪水清心茶',
    nameEn: 'White-Jade Gaiwan of Glacier-Snow Chamomile and Star-Anise Tea',
    lore: '胡桃木茶船托举温润八角羊脂白玉盖碗，玉盖斜倚碗沿，澄澈金黄高山雪水茶汤中舒展着整朵黄金洋甘菊与一枚八角星茴，专解长时间抄经观星之目眩神疲。',
    tags: [
      'cultures',
      'neutral_astral_monastic_order',
      'dish_tableware',
      'herbal_tea',
      'gaiwan',
      'octagonal_platter',
    ],
    boundsMin: { x: -0.15, z: -0.15 },
    boundsMax: { x: 0.15, y: 0.275, z: 0.15 },
    declaredPrimitives: 13,
    declaredVertices: 464,
    sourceMonsterIds: ['flora_alpine_chamomile_star_herb'],
    anatomicalPartId: 'dried_blossom_and_star_pod',
    prepRequirements: [
      {
        stepId: 'rinse_pollen_simmer_anise',
        method: 'sun_dry',
        labelZh: '低温阴干甘菊初沸雪水洗尘',
        checkSkill: '医药',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'overboiled_anise_acridity',
        failureDescZh: '久煮把八角辛辣苦油熬出，呛喉麻舌',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 8,
      requiredIngredients: [
        { ingredientId: 'alpine_golden_chamomile', qty: 2 },
        { ingredientId: 'sweet_star_anise_pod', qty: 1 },
      ],
      optionalSeasonings: ['wildflower_rock_honey'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 120,
      satietyRestore: 15,
      hpRestore: 14,
      manaRestore: 34,
      durationMinutes: 60,
      statModifiers: { WIS: 2 },
      resistancesGranted: ['psychic'],
      statusCures: ['frightened', 'blinded_glare'],
      wellFedBuffId: 'buff_meal_c4_as_chamomile_gaiwan_tea',
      wellFedBuffNameZh: '白玉清茗明目安神',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '洋甘菊的苹果甜香配上一丝恰到好处的八角暖意，双眼的酸涩一扫而空。',
        dubiousLineZh: '八角煮得太猛了，整碗茶只剩下冲鼻子的辛辣味。',
        moraleDelta: 9,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '羊脂白玉盖碗聚香不烫手，金黄茶汤温润甘甜，令人心神宁定。',
  }),

  // 11. Landform Wonder - Fallen Star Obelisk Crater
  createFallenStarObeliskCraterWonderEntry(),

  // 12. Hired NPC Staff Contract - Astral Cartographer Scribe (12 GP/day, 0 raw affinity leak)
  createAstralCartographerScribeStaffEntry(),
  ].map(upgradeScriptoriumCultureEntry)
);

if (DESCRIPTOR_METRICS_BY_ID.size !== SCRIPTORIUM_CULTURE_ENTRIES.length) {
  const knownIds = new Set(SCRIPTORIUM_CULTURE_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${SCRIPTORIUM_CULTURE_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: ASTRAL_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: SCRIPTORIUM_CULTURE_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      SCRIPTORIUM_CULTURE_ENTRIES.map((entry) => entry.createInstance())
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
      entries: SCRIPTORIUM_CULTURE_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_as_dish_osmanthus_crystal_mooncake_tray: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([58, 16, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.165, y: 0.078, z: 0.135 }) }) }),
  c4_as_furn_meteor_sand_clepsydra_stand: Object.freeze({ mod: _p2Mod1, vs: 0.015, span: Object.freeze([64, 108, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3375, y: 0.0, z: -0.3375 }), max: Object.freeze({ x: 0.3375, y: 1.605, z: 0.3375 }) }) }),
  c4_as_inst_hanging_meteoric_tubular_chimes: Object.freeze({ mod: _p3Mod0, vs: 0.007, span: Object.freeze([68, 84, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.0665 }), max: Object.freeze({ x: 0.196, y: 0.553, z: 0.0665 }) }) }),
  c4_as_wep_astrolabe_censer_flail_mace: Object.freeze({ mod: _p3Mod1, vs: 0.006, span: Object.freeze([76, 126, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.186, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.186, y: 0.702, z: 0.117 }) }) }),
  c4_as_bld_celestial_sundial_scriptorium: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([176, 148, 164]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -5.8 }), max: Object.freeze({ x: 5.8, y: 11.36, z: 5.8 }) }), kineticParts: [{"node": "scriptorium_sundial_ring", "mode": "spin", "axis": [0, 1, 0], "pivot": [-0.84, 1.44, 3.16], "speed": 0.25}], furnishingMeta: {"interactionSockets": [{"id": "sock_scriptorium_main_portal", "approachLocal": {"position": {"x": -0.04, "y": 0.16, "z": 2.04}}, "contactLocal": {"position": {"x": -0.04, "y": 0.16, "z": 1.08}}, "exitLocal": {"position": {"x": -0.04, "y": 0.16, "z": 0.28}}}, {"id": "sock_scriptorium_sundial_ring", "approachLocal": {"position": {"x": -0.84, "y": 0.16, "z": 4.12}}, "contactLocal": {"position": {"x": -0.84, "y": 1.44, "z": 3.16}}, "exitLocal": {"position": {"x": -0.84, "y": 0.16, "z": 4.44}}, "part": "scriptorium_sundial_ring"}, {"id": "sock_scriptorium_scribing_desk", "approachLocal": {"position": {"x": -2.92, "y": 0.16, "z": -0.68}}, "contactLocal": {"position": {"x": -2.92, "y": 0.88, "z": -1.64}}, "exitLocal": {"position": {"x": -2.92, "y": 0.16, "z": -0.36}}}, {"id": "sock_scriptorium_mirror_basin", "approachLocal": {"position": {"x": 2.52, "y": 0.16, "z": 4.12}}, "contactLocal": {"position": {"x": 2.52, "y": 0.56, "z": 3.48}}, "exitLocal": {"position": {"x": 2.52, "y": 0.16, "z": 4.44}}}, {"id": "sock_scriptorium_ink_hearth", "approachLocal": {"position": {"x": -4.28, "y": 0.16, "z": -3.56}}, "contactLocal": {"position": {"x": -4.28, "y": 0.64, "z": -4.2}}, "exitLocal": {"position": {"x": -4.28, "y": 0.16, "z": -3.24}}}]} }),
  c4_as_lab_starfall_resonator_vault: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([164, 172, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.64, y: 0.0, z: -5.32 }), max: Object.freeze({ x: 5.64, y: 12.88, z: 5.32 }) }), kineticParts: [{"node": "starfall_resonator_ring", "mode": "spin", "axis": [0, 1, 0], "pivot": [0, 1.92, -0.88], "amplitude": 1.57, "speed": 0.42}, {"node": "starfall_dome_tuning_fork", "mode": "spin", "axis": [0, 1, 0], "pivot": [0, 11.68, -0.88], "amplitude": 0.65, "speed": 0.3}], furnishingMeta: {"interactionSockets": [{"id": "sock_vault_south_portal", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.44}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.88}}}, {"id": "sock_vault_resonator_ring", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 0.52}}, "contactLocal": {"position": {"x": 0, "y": 1.44, "z": -0.28}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 0.84}}, "part": "starfall_resonator_ring"}, {"id": "sock_vault_dome_tuning_fork", "approachLocal": {"position": {"x": 0, "y": 2.88, "z": 1.16}}, "contactLocal": {"position": {"x": 0, "y": 11.84, "z": -0.88}}, "exitLocal": {"position": {"x": 0, "y": 2.88, "z": 1.32}}, "part": "starfall_dome_tuning_fork"}, {"id": "sock_vault_reflection_basin", "approachLocal": {"position": {"x": -3.32, "y": 0.16, "z": 5.08}}, "contactLocal": {"position": {"x": -3.32, "y": 0.64, "z": 4.6}}, "exitLocal": {"position": {"x": -3.32, "y": 0.16, "z": 5.24}}}, {"id": "sock_vault_star_chart_plaque", "approachLocal": {"position": {"x": 3, "y": 0.16, "z": 0.28}}, "contactLocal": {"position": {"x": 3.48, "y": 0.96, "z": -0.2}}, "exitLocal": {"position": {"x": 2.84, "y": 0.16, "z": 0.44}}}]} }),
  c4_as_dish_chamomile_star_anise_herbal_infusion: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([58, 36, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.159, y: 0.204, z: 0.099 }) }) }),
  c4_as_furn_illuminated_vellum_copyist_desk: Object.freeze({ mod: _p45Mod1, vs: 0.02, span: Object.freeze([84, 104, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0.0, z: -0.56 }), max: Object.freeze({ x: 0.72, y: 2.02, z: 0.56 }) }) }),
  c4_as_staff_astral_cartographer_scribe: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([62, 58, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8594, y: 0, z: -0.5469 }), max: Object.freeze({ x: 0.8594, y: 1.6563, z: 0.5469 }) }) }),
  c4_as_wonder_fallen_star_obelisk_crater: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([67, 77, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -1.675, y: 0, z: -1.675 }), max: Object.freeze({ x: 1.675, y: 3.85, z: 1.675 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c4_as_garment_pleated_midnight_tabard_skirt.js';
import * as _w10cMod1 from '../../wardrobe/wave10c_v2/c4_as_garment_silver_thread_monastic_cowl.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c4_as_garment_pleated_midnight_tabard_skirt: _w10cMod0,
  c4_as_garment_silver_thread_monastic_cowl: _w10cMod1,
});
export const pack = applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES);

export default pack;
