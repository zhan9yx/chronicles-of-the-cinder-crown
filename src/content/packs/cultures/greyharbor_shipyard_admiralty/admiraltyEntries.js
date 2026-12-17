/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyEntries.js
 * Complete 12-asset multi-category cultural expansion entries for Greyharbor Royal
 * Drydock, Maritime Prize Auction Rotunda & Armed Merchant Admiralty
 * (`pack_c4_culture_greyharbor_shipyard_admiralty`).
 */

import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
  TameablePetArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  DOMAIN_CULTURES,
  MAT_KEYS_DUAL_ADMIRALTY,
  MAT_KEYS_SHIPYARD_ARCH,
  MAT_KEYS_SINGLE_BANQUET,
  POLITY_GREYHARBOR,
  buildAdmiraltyAttachment,
  createAdmiraltyIconRecipe,
  createAdmiraltyVoxelBudget,
  createSocketTransform,
  makeAabbCollider,
  makeInteractionSocket,
} from './admiraltyHelpers.js';
import { buildAdmiraltyVisual } from './admiraltyVoxelMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const PACK_ID = 'pack_c4_culture_greyharbor_shipyard_admiralty';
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

function getMeasuredAdmiraltyMetrics(id, category, sharedMaterialKeys) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in ${PACK_ID}`);
  }
  const cap = ASSET_BUDGETS[category] || ASSET_BUDGETS.prop;
  if (measured.declaredVertices <= 0 || measured.declaredVertices > cap.maxVertices) {
    throw new RangeError(
      `descriptorMetrics.json declaredVertices out of range for "${id}": stored=${measured.declaredVertices}, max=${cap.maxVertices}`
    );
  }
  if (measured.declaredPrimitives <= 0 || measured.declaredPrimitives > cap.maxPrimitives) {
    throw new RangeError(
      `descriptorMetrics.json declaredPrimitives out of range for "${id}": stored=${measured.declaredPrimitives}, max=${cap.maxPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== sharedMaterialKeys.length || measured.declaredDrawCalls > cap.maxDrawCalls) {
    throw new RangeError(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${measured.declaredDrawCalls}, expected=${sharedMaterialKeys.length}`
    );
  }
  const budget = createAdmiraltyVoxelBudget({
    category,
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys,
    voxelSizeMeters: measured.voxelSizeMeters,
  });
  return { bounds: measured.bounds, budget };
}

const PROSPERITY_ALL = Object.freeze([
  'ruined',
  'weathered',
  'flourishing',
  'prosperous',
]);

/* ============================================================================
 * 1. Shipyard & Maritime Auction Architecture (2 entries)
 *    - Entry 1: ArchitecturalMassingAndDecayBase (T_junction, min.y = -2.8)
 *    - Entry 2: ArchitecturalBuildingBase (Stepped Octagonal Rotunda, min.y = -2.6)
 * ========================================================================== */

function buildMaritimeBuildingMeta({
  id,
  ordinal,
  buildingRole,
  foundationDepthM,
  halfW,
  halfD,
  wallHeightM,
  doorClearWidthM = 1.6,
  doorClearHeightM = 2.6,
}) {
  const wallT = 0.45;
  const halfDoor = doorClearWidthM * 0.5;

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_skirt`, id, -halfW - 0.3, -foundationDepthM, -halfD - 0.3, halfW + 0.3, 0, halfD + 0.3, 'foundation_skirt', 0),
    makeAabbCollider(`${id}_col_north`, id, -halfW, 0, -halfD, halfW, wallHeightM, -halfD + wallT, 'wall_masonry', 0),
    makeAabbCollider(`${id}_col_west`, id, -halfW, 0, -halfD + wallT, -halfW + wallT, wallHeightM, halfD - wallT, 'wall_masonry', 0),
    makeAabbCollider(`${id}_col_east`, id, halfW - wallT, 0, -halfD + wallT, halfW, wallHeightM, halfD - wallT, 'wall_masonry', 0),
    makeAabbCollider(`${id}_col_south_l`, id, -halfW, 0, halfD - wallT, -halfDoor, wallHeightM, halfD, 'door_jamb', 0),
    makeAabbCollider(`${id}_col_south_r`, id, halfDoor, 0, halfD - wallT, halfW, wallHeightM, halfD, 'door_jamb', 0),
    makeAabbCollider(`${id}_col_lintel`, id, -halfDoor, doorClearHeightM, halfD - wallT, halfDoor, wallHeightM, halfD, 'door_lintel', 0),
  ]);

  const baseSpan = 8400 + ordinal * 10;
  const floors = Object.freeze([
    Object.freeze({
      id: baseSpan,
      domainId: 0,
      floorId: 0,
      ownerId: 840 + ordinal,
      bottomY: -0.2,
      topY: 0.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: baseSpan + 1,
      domainId: 0,
      floorId: 1,
      ownerId: 840 + ordinal,
      bottomY: 2.4,
      topY: 2.6,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `${id}_portal_main_01`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.3, z: halfD - wallT * 0.5 }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.3, z: 0 }),
        halfExtents: Object.freeze({ x: halfW - wallT, y: 1.3, z: halfD - wallT }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([baseSpan + 8]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole,
    polityId: POLITY_GREYHARBOR,
    stories: 2,
    prosperityStatesSupported: PROSPERITY_ALL,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  return { colliders, buildingMeta };
}

function createDrydockGantryRopewalkEntry() {
  const id = 'c4_gh_bld_drydock_gantry_ropewalk_shed';
  const name = '灰港柚木龙门吊架造船索具坊';
  const nameEn = 'Greyharbor Teak Gantry Drydock Rigging & Ropewalk Shed';
  const lore = '坐落于灰港皇家干船坞滑道顶端的T字复合造船索具坊，二点八米珊瑚条石沉箱深扎潮间岩床，前跨巨型柚木龙门吊架配黄铜滑车组以吊装整根主桅与龙骨，后翼纵向长廊专司拧制浸焦油大麻锚缆。';
  const foundationDepthM = 2.8;

  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'building',
    MAT_KEYS_SHIPYARD_ARCH
  );

  const { colliders, buildingMeta } = buildMaritimeBuildingMeta({
    id,
    ordinal: 1,
    buildingRole: 'drydock_shipyard_ropewalk',
    foundationDepthM,
    halfW: 4.2,
    halfD: 3.6,
    wallHeightM: 4.8,
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.7,
  });

  const diegeticAnchors = [
    {
      anchorId: `${id}_rigging_bench`,
      anchorType: 'counter',
      labelZh: '船坞桅帆索具监造调度台',
      localOffset: { x: -1.4, y: 0.0, z: 0.8 },
      yawRad: 3.141593,
      linkedInteraction: 'commission_vessel_rigging_upgrade',
    },
    {
      anchorId: `${id}_gantry_hoist`,
      anchorType: 'smithing_anvil',
      labelZh: '柚木龙门滑车吊装绞盘位',
      localOffset: { x: 0.0, y: 0.0, z: 3.4 },
      yawRad: 0.0,
      linkedInteraction: 'operate_drydock_gantry_winch',
    },
  ];

  const interactionSockets = Object.freeze(
    diegeticAnchors.map((a) =>
      makeInteractionSocket({
        id: `${id}_sock_${a.anchorType}`,
        entityId: id,
        actionId: a.linkedInteraction,
        x: a.localOffset.x,
        y: a.localOffset.y,
        z: a.localOffset.z,
        yawRad: a.yawRad,
      })
    )
  );



  const iconRecipe = createAdmiraltyIconRecipe(id, {
    azimuthDeg: 40,
    elevationDeg: 27,
    primaryMat: 'mat_c4_gh_coral_ashlar',
    secondaryMat: 'mat_c4_gh_teak_gantry',
    fixedMat: 'mat_c4_gh_gilded_brass_glow',
  });

  const tags = Object.freeze([
    'building',
    'drydock_shipyard',
    'ropewalk_shed',
    'T_junction',
    'kingdom_greyharbor_south',
  ]);
  const buildSpec = Object.freeze({ id, category: 'building', sculptKind: 'drydock_gantry_ropewalk_shed', budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'building',
    domain: DOMAIN_CULTURES,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    polityId: POLITY_GREYHARBOR,
    tags,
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
        tags: [...tags],
        icon: iconRecipe.recipeId,
        buildingRole: 'drydock_shipyard_ropewalk',
        voxelSize: 0.12,
        stories: 2,
        hasDormers: false,
        hasChimney: true,
        massingTopology: 'T_junction',
        defaultConditionGrade: 'prosperous_dressed_stone',
        primaryWidthM: 8.8,
        primaryDepthM: 7.4,
        primaryWallHeightM: 4.8,
        foundationSkirtDepthM: foundationDepthM,
        doorSide: '+z',
        diegeticAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

function createMaritimePrizeAuctionRotundaEntry() {
  const id = 'c4_gh_bld_maritime_prize_auction_rotunda';
  const name = '珊瑚石阶梯八角重檐远洋奇珍拍卖堂';
  const nameEn = 'Coral-Ashlar Stepped-Octagonal Maritime Prize Auction Rotunda';
  const lore = '自由海商同盟竞拍沉船秘宝、南洋香料整舱期货与捕获私掠船产的海事地标堂馆，全栋以阶梯切角珊瑚白石砌成正八角双层重檐楼阁，顶冠八角采光铜灯亭与鎏金风向罗盘针。';
  const foundationDepthM = 2.6;

  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'building',
    MAT_KEYS_SHIPYARD_ARCH
  );

  const { colliders, buildingMeta } = buildMaritimeBuildingMeta({
    id,
    ordinal: 2,
    buildingRole: 'maritime_prize_auction_hall',
    foundationDepthM,
    halfW: 3.6,
    halfD: 3.6,
    wallHeightM: 5.0,
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.6,
  });

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_central_rostrum`,
      entityId: id,
      actionId: 'bid_maritime_prize_lot',
      x: 0,
      y: 0,
      z: 0.9,
    }),
    makeInteractionSocket({
      id: `${id}_sock_prize_ledger`,
      entityId: id,
      actionId: 'inspect_admiralty_prize_docket',
      x: 1.6,
      y: 0,
      z: 1.2,
    }),
  ]);



  const iconRecipe = createAdmiraltyIconRecipe(id, {
    azimuthDeg: 36,
    elevationDeg: 28,
    primaryMat: 'mat_c4_gh_coral_ashlar',
    secondaryMat: 'mat_c4_gh_sea_slate_roof',
    fixedMat: 'mat_c4_gh_gilded_brass_glow',
  });

  const tags = Object.freeze([
    'building',
    'auction_rotunda',
    'stepped_octagonal',
    'maritime_admiralty',
    'kingdom_greyharbor_south',
  ]);
  const buildSpec = Object.freeze({ id, category: 'building', sculptKind: 'maritime_prize_auction_rotunda', budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'building',
    domain: DOMAIN_CULTURES,
    baseClass: 'ArchitecturalBuildingBase',
    polityId: POLITY_GREYHARBOR,
    tags,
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
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        buildingRole: 'maritime_prize_auction_hall',
        voxelSize: 0.12,
        stories: 2,
        hasDormers: true,
        hasChimney: false,
        windowStyle: 'arched_brass',
      });
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 2. Auction & Cellar Furnishings (2 entries, PlaceableInteriorFurnishingBase)
 * ========================================================================== */

function createAdmiraltyFurnishingEntry({
  id,
  name,
  nameEn,
  lore,
  functionalSlotType,
  footprintW,
  footprintD,
  heightM,
  purchaseCostGp,
  contributionSpec,
  voxelPalette,
  boundsMaxX,
  boundsMaxZ,
  sculptKind,
  actionId,
  tags,
}) {
  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'furnishing',
    MAT_KEYS_DUAL_ADMIRALTY
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_body`, id, -boundsMaxX, 0, -boundsMaxZ, boundsMaxX, heightM, boundsMaxZ, 'furnishing_solid', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_interact`,
      entityId: id,
      actionId,
      x: 0,
      y: 0,
      z: boundsMaxZ + 0.15,
      dz: 0.65,
    }),
  ]);

  const iconRecipe = createAdmiraltyIconRecipe(id, { azimuthDeg: 36, elevationDeg: 28 });

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets,
    contributionSpec: Object.freeze({ ...contributionSpec }),
    iconRecipe,
  });



  const buildSpec = Object.freeze({ id, category: 'furnishing', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'furnishing',
    domain: DOMAIN_CULTURES,
    baseClass: 'PlaceableInteriorFurnishingBase',
    polityId: POLITY_GREYHARBOR,
    tags: Object.freeze([...tags]),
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
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        functionalSlotType,
        footprintW,
        footprintD,
        heightM,
        voxelSize: budget.voxelSizeMeters,
        purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette,
      });
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 3. Sea-Merchant Admiral Garments (2 entries, IsekaiRelicAndGuildArtifactBase)
 * ========================================================================== */

function createAdmiraltyGarmentEntry({
  id,
  name,
  nameEn,
  lore,
  slot,
  shellLayer,
  shellOffsetMeters,
  bodyMask,
  preserveMask,
  requiredBones,
  clearanceByRegion,
  incompatibleTags,
  defaultPrimaryDyeId,
  defaultSecondaryDyeId,
  boundsMax,
  sculptKind,
  buyPrice,
  sellPrice,
  tags,
}) {
  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'garment',
    MAT_KEYS_DUAL_ADMIRALTY
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_garment`, id, -boundsMax.x, 0, -boundsMax.z, boundsMax.x, boundsMax.y, boundsMax.z, 'garment_stand', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_wardrobe`,
      entityId: id,
      actionId: 'equip_or_dye_admiralty_garment',
      x: 0,
      y: 0,
      z: boundsMax.z + 0.14,
    }),
  ]);

  const iconRecipe = createAdmiraltyIconRecipe(id, { azimuthDeg: 34, elevationDeg: 24 });

  const garmentMeta = Object.freeze({
    slot,
    shellLayer,
    shellOffsetMeters,
    bodyMask: Object.freeze([...bodyMask]),
    preserveMask: Object.freeze([...preserveMask]),
    requiredBones: Object.freeze([...requiredBones]),
    clearanceByRegion: Object.freeze({ ...clearanceByRegion }),
    incompatibleTags: Object.freeze([...incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId,
    defaultSecondaryDyeId,
    collectionId: 'col_c4_greyharbor_admiralty_dress',
    acquisitionChannels: Object.freeze([
      'greyharbor_shipyard_quartermaster',
      'maritime_prize_auction',
    ]),
    iconRecipe,
  });



  const buildSpec = Object.freeze({ id, category: 'garment', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'garment',
    domain: DOMAIN_CULTURES,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: POLITY_GREYHARBOR,
    tags: Object.freeze([...tags]),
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
    garmentMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'E',
        appraisalDifficultyDc: 11,
        revealedTrueState: {
          trueNameZh: name,
          trueLoreZh: lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: {
            polityId: POLITY_GREYHARBOR,
            slot,
            shellLayer,
            shellOffsetMeters,
            enchantmentBonus: 1,
            buyPrice,
            sellPrice,
          },
          passivePowers: ['抵御海风浪花湿滑并提升港口海事交涉声望'],
        },
      });
      inst.garmentMeta = garmentMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 4. Naval Cutlass & Sea-Shanty Concertina (2 entries, weapon_tool)
 * ========================================================================== */

function createAdmiraltyHandheldEntry({
  id,
  name,
  nameEn,
  lore,
  sculptKind,
  boundsMax,
  attachmentCfg,
  actionId,
  dndStats,
  tags,
}) {
  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'weapon_tool',
    MAT_KEYS_DUAL_ADMIRALTY
  );

  const { attachmentProfile, gripSockets } = buildAdmiraltyAttachment({
    id,
    bounds,
    ...attachmentCfg,
  });

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_item`, id, -boundsMax.x, 0, -boundsMax.z, boundsMax.x, boundsMax.y, boundsMax.z, 'weapon_tool_solid', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_use`,
      entityId: id,
      actionId,
      x: 0,
      y: attachmentCfg.primaryPos.y,
      z: 0,
      actorAnchor: 'hand.R',
    }),
  ]);



  const iconRecipe = createAdmiraltyIconRecipe(id, { azimuthDeg: 36, elevationDeg: 25 });
  const buildSpec = Object.freeze({ id, category: 'weapon_tool', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'weapon_tool',
    domain: DOMAIN_CULTURES,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: POLITY_GREYHARBOR,
    tags: Object.freeze([...tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
    equipmentMeta: Object.freeze({ ...dndStats, polityId: POLITY_GREYHARBOR }),
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: dndStats.requiredGuildPlateRank,
        appraisalDifficultyDc: 13,
        revealedTrueState: {
          trueNameZh: name,
          trueLoreZh: lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
          trueStats: { ...dndStats, polityId: POLITY_GREYHARBOR },
          passivePowers: [...dndStats.passivePowers],
        },
      });
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 5. Harbor Grand Banquet Dishes (2 entries, MonsterCulinaryIngredientAndDishBase)
 * ========================================================================== */

function createAdmiraltyBanquetEntry({
  id,
  name,
  nameEn,
  lore,
  entryKind,
  sculptKind,
  boundsMax,
  sourceMonsterIds,
  prepRequirements,
  cookwareAndHeatSpec,
  nutritionAndBuffs,
  defaultTastingLineZh,
  tags,
}) {
  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'dish_tableware',
    MAT_KEYS_SINGLE_BANQUET
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_dish`, id, -boundsMax.x, 0, -boundsMax.z, boundsMax.x, boundsMax.y, boundsMax.z, 'dish_tableware', 0),
  ]);

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_dine`,
      entityId: id,
      actionId: 'savor_admiralty_banquet',
      x: 0,
      y: 0,
      z: boundsMax.z + 0.12,
      dz: 0.45,
      approachRadius: 0.85,
    }),
  ]);



  const iconRecipe = createAdmiraltyIconRecipe(id, {
    azimuthDeg: 38,
    elevationDeg: 34,
    outputSizePx: 96,
    primaryMat: 'mat_c4_gh_harbor_banquet',
    secondaryMat: 'mat_c4_gh_harbor_banquet',
    fixedMat: 'mat_c4_gh_harbor_banquet',
  });

  const buildSpec = Object.freeze({ id, category: 'dish_tableware', sculptKind, budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'dish_tableware',
    domain: DOMAIN_CULTURES,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    polityId: POLITY_GREYHARBOR,
    tags: Object.freeze([...tags]),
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
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        entryKind,
        sourceMonsterIds,
        prepRequirements,
        cookwareAndHeatSpec,
        nutritionAndBuffs,
        defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 6A. Twin-Mast Armed Merchant Brigantine (SeafaringVesselArchetypeBase)
 * ========================================================================== */

function createGildedMerchantBrigantineEntry() {
  const id = 'c4_gh_vessel_gilded_merchant_brigantine';
  const name = '灰港鎏金狮首双桅武装商船';
  const nameEn = 'Greyharbor Gilded Sea-Lion Twin-Mast Armed Merchant Brigantine';
  const lore = '自由海商同盟远洋护航主力双桅横纵混合帆武装商船，二点三零米包铜深龙骨稳压大洋风浪，前桅挂双层横帆抢顺风极速，主桅配纵帆兼顾侧风机动，船首昂立鎏金咆哮海狮像，艉楼齐备舵轮与双盏金灯。';
  const draftDepthM = 2.3;
  const hullLengthM = 4.78;
  const beamWidthM = 1.61;

  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'vessel',
    MAT_KEYS_SHIPYARD_ARCH
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_hull`, id, -2.1, -draftDepthM, -6.8, 2.1, 1.15, 7.1, 'vessel_hull', 0),
    makeAabbCollider(`${id}_col_poopdeck`, id, -1.9, 1.15, -6.7, 1.9, 2.25, -3.6, 'vessel_quarterdeck', 0),
  ]);

  const deckStationAnchors = [
    { stationId: 'helm_poop_wheel', role: 'helm', labelZh: '艉楼鎏金舵轮掌舵位', localOffset: { x: 0, y: 0.96, z: -1.85 } },
    { stationId: 'mainmast_brig_trim', role: 'sail_trim', labelZh: '主桅纵横帆缭绳操帆位', localOffset: { x: 0, y: 0.6, z: -0.78 } },
    { stationId: 'foremast_yard_trim', role: 'sail_trim', labelZh: '前桅横帆桁索操帆位', localOffset: { x: 0, y: 0.6, z: 0.72 } },
    { stationId: 'port_gunwale_deck', role: 'crew_deck', labelZh: '左舷护航炮甲板警戒位', localOffset: { x: -0.58, y: 0.6, z: 0.08 } },
    { stationId: 'starboard_gunwale_deck', role: 'crew_deck', labelZh: '右舷海商押运观海位', localOffset: { x: 0.58, y: 0.6, z: 0.08 } },
    { stationId: 'lion_prow_pet_perch', role: 'pet_station', labelZh: '鎏金狮首斜桅伴侣宠物站位', localOffset: { x: 0, y: 1.02, z: 2.18 } },
  ];

  const interactionSockets = Object.freeze(
    deckStationAnchors.map((st) =>
      makeInteractionSocket({
        id: `${id}_sock_${st.stationId}`,
        entityId: id,
        actionId: `station_${st.role}`,
        x: st.localOffset.x,
        y: st.localOffset.y,
        z: st.localOffset.z,
        dz: -0.7,
        yawRad: 0,
      })
    )
  );

  const hullProfile = Object.freeze({
    vesselId: id,
    lengthMeters: hullLengthM,
    beamMeters: beamWidthM,
    draftMeters: draftDepthM,
    samplePointsLocal: Object.freeze([
      Object.freeze({ x: 0, y: -draftDepthM, z: 2.15 }),
      Object.freeze({ x: 0, y: -draftDepthM, z: -2.05 }),
      Object.freeze({ x: -0.74, y: -1.1, z: 0 }),
      Object.freeze({ x: 0.74, y: -1.1, z: 0 }),
      Object.freeze({ x: 0, y: -draftDepthM, z: 0 }),
    ]),
    deckFloors: Object.freeze([
      Object.freeze({
        id: 8490,
        domainId: 3,
        floorId: 0,
        ownerId: 851,
        bottomY: 0.4,
        topY: 0.6,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 33,
        revision: 1,
      }),
    ]),
    colliders,
  });

  const iconRecipe = createAdmiraltyIconRecipe(id, {
    azimuthDeg: 42,
    elevationDeg: 24,
    primaryMat: 'mat_c4_gh_teak_gantry',
    secondaryMat: 'mat_c4_gh_sea_slate_roof',
    fixedMat: 'mat_c4_gh_gilded_brass_glow',
  });

  const tags = Object.freeze([
    'vessel',
    'twin_mast_brig',
    'twin_mast_square_brig',
    'armed_merchant_brigantine',
    'kingdom_greyharbor_south',
  ]);
  const buildSpec = Object.freeze({ id, category: 'vessel', sculptKind: 'gilded_merchant_brigantine', budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'vessel',
    domain: DOMAIN_CULTURES,
    baseClass: 'SeafaringVesselArchetypeBase',
    polityId: POLITY_GREYHARBOR,
    tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    interactionSockets,
    hullProfile,
    budget,
    iconRecipe,
    createInstance() {
      return new SeafaringVesselArchetypeBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        propulsionRigType: 'twin_mast_square_brig',
        draftDepthM,
        hullLengthM,
        beamWidthM,
        baseCruiseSpeedMps: 6.9,
        maxHullDurability: 310,
        voxelSize: budget.voxelSizeMeters,
        logisticsSpec: {
          cargoCapacityKg: 1450,
          cargoHoldSlots: 32,
          freshWaterCapacityLiters: 360,
          rationCapacityUnits: 210,
          waterBurnPerCrewPerDayLiters: 2.5,
          rationBurnPerCrewPerDayUnits: 1.5,
          maxCrewAndCompanions: 10,
        },
        deckStationAnchors,
      });
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * 6B. Sea-Merchant Companion Pet: Scarlet Macaw (TameablePetArchetypeBase)
 *     Strict plain naming: '红羽金刚鹦鹉', zero raw numeric affinity exposure!
 * ========================================================================== */

function createHarborScarletMacawEntry() {
  const id = 'c4_gh_pet_harbor_scarlet_macaw';
  const name = '红羽金刚鹦鹉';
  const nameEn = 'Scarlet Macaw';
  const lore = '常见于南洋灰港船长肩头与海事商馆檐廊的聪慧攀禽，通体披覆鲜红背羽，翼中横贯金黄与钴蓝飞羽，喜食甜巴旦木仁与蜜晒果干，能凭敏锐视力在夜营与船头高鸣示警。';

  const { bounds, budget } = getMeasuredAdmiraltyMetrics(
    id,
    'pet',
    MAT_KEYS_DUAL_ADMIRALTY
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_pet`, id, -0.14, 0, -0.18, 0.14, 0.48, 0.18, 'companion_pet', 0),
  ]);

  const sockets = Object.freeze([
    createSocketTransform('head', 'head', { x: 0, y: 0.42, z: 0.06 }, [0, 0, 0]),
    createSocketTransform('chest', 'chest', { x: 0, y: 0.26, z: 0.02 }, [0, 0, 0]),
    createSocketTransform('foot.L', 'foot.L', { x: -0.03, y: 0.14, z: 0.02 }, [0, 0, 0]),
    createSocketTransform('foot.R', 'foot.R', { x: 0.03, y: 0.14, z: 0.02 }, [0, 0, 0]),
  ]);

  const creatureMeta = Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    voxelSizeMeters: budget.voxelSizeMeters,
    sockets,
    colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze([
      'idle',
      'perch_preen',
      'hop_follow',
      'wing_flap',
      'squawk_alert',
    ]),
  });

  const interactionSockets = Object.freeze([
    makeInteractionSocket({
      id: `${id}_sock_feed_pet`,
      entityId: id,
      actionId: 'feed_or_coax_companion_pet',
      x: 0,
      y: 0,
      z: 0.24,
      dz: 0.5,
      approachRadius: 0.9,
    }),
  ]);



  const iconRecipe = createAdmiraltyIconRecipe(id, {
    azimuthDeg: 34,
    elevationDeg: 22,
    outputSizePx: 128,
  });

  const tags = Object.freeze([
    'pet',
    'avian_companion',
    'scarlet_macaw',
    'plain_named_fauna',
    'seafaring_mascot',
    'kingdom_greyharbor_south',
  ]);
  const buildSpec = Object.freeze({ id, category: 'pet', sculptKind: 'harbor_scarlet_macaw', budget });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'pet',
    domain: DOMAIN_CULTURES,
    baseClass: 'TameablePetArchetypeBase',
    polityId: POLITY_GREYHARBOR,
    tags,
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
    creatureMeta,
    createInstance() {
      return new TameablePetArchetypeBase({
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        rigCategory: 'avian',
        sizeTier: 'small_fauna',
        bodySizeM: 0.53,
        voxelSize: budget.voxelSizeMeters,
        enforcePlainNaming: true,
        habitatMedium: 'arboreal_avian',
        dietType: 'omnivore',
        petSpeciesKey: 'scarlet_macaw',
        favoriteBaits: [
          { itemId: 'tropical_almond_nut', labelZh: '南洋甜巴旦木仁', latentBondShift: 22 },
          { itemId: 'dried_mango_slice', labelZh: '海港蜜晒芒果干', latentBondShift: 18 },
        ],
        dislikedBaitIds: ['bitter_kelp_ash'],
        followGaitSpec: {
          gaitStyle: 'perch_glide_hop',
          idealFollowDistM: 1.6,
          catchUpSprintDistM: 4.8,
          strideFreqHz: 4.0,
          bobAmplitudeM: 0.05,
          canBoardSeafaringVessel: true,
        },
        fieldSpecialtySpec: {
          specialtyType: 'night_camp_bark_watch',
          detectionRadiusM: 16.0,
          cooldownSec: 30,
          baseSkillCheckBonus: 3,
          cueActionZh: '振起赤红金蓝长翼绕桅清鸣，喙尖朝暗处潜近动静频频点头示警',
        },
        homePremisesBehaviorSpec: {
          customerFootfallBonusPct: 0.16,
          pestAndRodentSuppressionPct: 0.45,
          nightBurglaryDeterrenceBonus: 0.32,
          preferredRestSlotType: 'pet_bed',
          idleShopBehaviorZh: '立在门廊柚木横杆上梳理彩羽，用洪亮清脆的海港吉祥话招呼来客',
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildAdmiraltyVisual(buildSpec, ctx);
    },
  });
}

/* ============================================================================
 * Assemble All 12 Admiralty & Drydock Cultural Entries
 * ========================================================================== */

export const GREYHARBOR_ADMIRALTY_ENTRIES = Object.freeze([
  // 1-2: Drydock & Maritime Prize Auction Architecture
  createDrydockGantryRopewalkEntry(),
  createMaritimePrizeAuctionRotundaEntry(),

  // 3-4: Auction & Rum-Cellar Furnishings
  createAdmiraltyFurnishingEntry({
    id: 'c4_gh_furn_auctioneer_gavel_rostrum_podium',
    name: '红木镶黄铜锚纹海事拍卖师高台',
    nameEn: 'Mahogany Brass-Anchor Maritime Auctioneer Rostrum Podium',
    lore: '灰港奇珍拍卖堂核心陈设的双阶红木拍卖师讲坛，正面镶嵌锻造黄铜海锚徽记，倾斜台面配齐拍品清册、黄铜击响座与硬木定槌。',
    functionalSlotType: 'counter',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.24,
    purchaseCostGp: 76,
    contributionSpec: {
      comfortScoreDelta: 4,
      displaySlotCapacity: 3,
      storageSlotCapacity: 4,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    voxelPalette: {
      primaryHex: 0x5e2e20,
      secondaryHex: 0x401e14,
      accentHex: 0xd9a643,
      emissiveHex: 0xe8d9b7,
    },
    boundsMaxX: 0.68,
    boundsMaxZ: 0.4,
    sculptKind: 'auctioneer_gavel_rostrum_podium',
    actionId: 'conduct_maritime_prize_auction',
    tags: ['furnishing', 'auction_podium', 'rostrum_counter', 'kingdom_greyharbor_south'],
  }),
  createAdmiraltyFurnishingEntry({
    id: 'c4_gh_furn_oak_rum_cask_cradle_rack',
    name: '铁箍橡木陈年朗姆酒双层横桶架',
    nameEn: 'Iron-Hooped Oak Aged Rum Double-Tier Cask Cradle Rack',
    lore: '海港酒窖与武装商船底舱通用的榫卯白橡木鞍座双层酒桶架，下层并列两只黑铁箍焦香朗姆桶，上层稳托船长私藏陈酿母桶，前端皆装黄铜龙头。',
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.32,
    purchaseCostGp: 68,
    contributionSpec: {
      comfortScoreDelta: 3,
      displaySlotCapacity: 0,
      storageSlotCapacity: 16,
      customerSeatCapacity: 0,
      lightRadiusM: 0,
    },
    voxelPalette: {
      primaryHex: 0x784f30,
      secondaryHex: 0x4d3320,
      accentHex: 0xd9a643,
      emissiveHex: 0x33373d,
    },
    boundsMaxX: 0.68,
    boundsMaxZ: 0.4,
    sculptKind: 'oak_rum_cask_cradle_rack',
    actionId: 'tap_or_store_aged_rum_cask',
    tags: ['furnishing', 'storage_chest', 'rum_cask_rack', 'kingdom_greyharbor_south'],
  }),

  // 5-6: Sea-Merchant Admiral Garments
  createAdmiraltyGarmentEntry({
    id: 'c4_gh_garment_plumed_cocked_bicorne_hat',
    name: '海商船长金边白羽双角礼帽',
    nameEn: 'Merchant-Captain Gold-Braided White-Plumed Bicorne Hat',
    lore: '自由海商同盟远洋船长出席海事拍卖与检阅护航船队佩带的深海蓝硬毡双角礼帽，前后折檐滚镶金线编带与黄铜帽章，帽顶斜插洁白海鹭长翎。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    bodyMask: ['NECK'],
    preserveMask: ['NECK'],
    requiredBones: ['head', 'neck'],
    clearanceByRegion: { NECK: 0.024 },
    incompatibleTags: ['full_closed_greathelm'],
    defaultPrimaryDyeId: 'dye_greyharbor_storm_navy',
    defaultSecondaryDyeId: 'dye_heron_feather_ivory',
    boundsMax: { x: 0.24, y: 0.44, z: 0.16 },
    sculptKind: 'plumed_cocked_bicorne_hat',
    buyPrice: 220,
    sellPrice: 132,
    tags: ['garment', 'headwear_hat', 'bicorne_hat', 'dyeable_dual_channel', 'kingdom_greyharbor_south'],
  }),
  createAdmiraltyGarmentEntry({
    id: 'c4_gh_garment_tarred_canvas_deck_turnboots',
    name: '防滑鲸油帆布翻口甲板长靴',
    nameEn: 'Whale-Oil Tarred Canvas Fold-Cuff Non-Slip Deck Turnboots',
    lore: '灰港水手与掌舵官应对暴雨湿滑倾斜甲板的防滑长靴，靴筒以浸涂鲸油的厚牛皮缝合粗帆布宽翻口，踝部系有防脱黄铜方扣，粗齿焦油靴底稳咬湿木船板。',
    slot: 'footwear_shoes',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    bodyMask: ['SHIN_L', 'SHIN_R', 'FOOT_L', 'FOOT_R'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
    clearanceByRegion: {
      SHIN_L: 0.024,
      SHIN_R: 0.024,
      FOOT_L: 0.024,
      FOOT_R: 0.024,
    },
    incompatibleTags: ['sabaton_spiked_greaves'],
    defaultPrimaryDyeId: 'dye_tarred_walnut_leather',
    defaultSecondaryDyeId: 'dye_sailcloth_buff_cream',
    boundsMax: { x: 0.22, y: 0.52, z: 0.18 },
    sculptKind: 'tarred_canvas_deck_turnboots',
    buyPrice: 185,
    sellPrice: 111,
    tags: ['garment', 'footwear_shoes', 'deck_turnboots', 'dyeable_dual_channel', 'kingdom_greyharbor_south'],
  }),

  // 7-8: Naval Cutlass & Sea-Shanty Concertina
  createAdmiraltyHandheldEntry({
    id: 'c4_gh_wep_brass_basket_naval_cutlass',
    name: '黄铜护篮雕花登船弯刀',
    nameEn: 'Filigree Brass-Basket Naval Boarding Cutlass',
    lore: '灰港海事军械坊为护航舰军官精锻的雕花黄铜护篮登船弯刀，镂空浪纹护手严密护住持刀手背，鳐鱼皮防滑握柄配微曲开槽精钢宽刃，狭舱格斗迅捷凌厉。',
    sculptKind: 'brass_basket_naval_cutlass',
    boundsMax: { x: 0.13, y: 0.88, z: 0.07 },
    attachmentCfg: {
      primarySocket: 'grip.R',
      primaryPos: { x: 0, y: 0.12, z: 0 },
      primaryEuler: [1.570796, 0, 0],
      stowSocket: 'belt.L',
      stowPos: { x: -0.15, y: -0.05, z: -0.05 },
      stowEuler: [0.436332, 0, -0.226893],
      exclusiveChannels: ['HAND_R'],
    },
    actionId: 'naval_cutlass_slash_parry',
    dndStats: {
      equipmentSlot: 'main_hand',
      handedness: 'one_handed',
      damageDice: '1d6',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 280,
      sellPrice: 168,
      weightKg: 1.28,
      requiredGuildPlateRank: 'D',
      passivePowers: ['护篮格挡反击检定获益', '摇晃甲板与涉水接战不减损命中'],
    },
    tags: ['weapon', 'naval_cutlass', 'finesse_blade', 'kingdom_greyharbor_south'],
  }),
  createAdmiraltyHandheldEntry({
    id: 'c4_gh_inst_hexagonal_sea_shanty_concertina',
    name: '八角阶梯红木水手号子六角手风琴',
    nameEn: 'Stepped-Hexagonal Mahogany Sea-Shanty Sailor Concertina',
    lore: '以阶梯切角工艺打磨出棱面红木琴箱的水手号子手风琴，两端镂空黄铜簧片音窗声音洪亮穿透海浪，青蓝双色折叠皮风箱推拉间引领全船齐唱绞锚船歌。',
    sculptKind: 'hexagonal_sea_shanty_concertina',
    boundsMax: { x: 0.22, y: 0.36, z: 0.16 },
    attachmentCfg: {
      primarySocket: 'grip.L',
      primaryPos: { x: -0.2, y: 0.17, z: 0 },
      primaryEuler: [0, -1.570796, 0],
      secondarySocket: 'grip.R',
      secondaryPos: { x: 0.2, y: 0.17, z: 0 },
      secondaryEuler: [0, 1.570796, 0],
      stowSocket: 'belt.R',
      stowPos: { x: 0.17, y: -0.06, z: -0.07 },
      stowEuler: [0, 1.570796, 0],
      exclusiveChannels: ['HAND_L', 'HAND_R'],
    },
    actionId: 'perform_sea_shanty_concertina',
    dndStats: {
      equipmentSlot: 'instrument_two_hand',
      handedness: 'two_handed',
      instrumentFamily: 'free_reed_bellows',
      bardicPerformanceBonus: 2,
      enchantmentBonus: 2,
      buyPrice: 270,
      sellPrice: 162,
      weightKg: 1.45,
      requiredGuildPlateRank: 'D',
      passivePowers: ['演奏绞锚号子提升全船操帆转向效率', '港口酒馆合奏鼓舞护航士气'],
    },
    tags: ['instrument', 'concertina', 'sea_shanty', 'playable_instrument', 'kingdom_greyharbor_south'],
  }),

  // 9-10: Harbor Grand Banquet Dishes (declaredDrawCalls: 1)
  createAdmiraltyBanquetEntry({
    id: 'c4_gh_dish_saffron_lobster_seafood_bisque',
    name: '白瓷双耳汤盅藏红花龙虾浓汤',
    nameEn: 'Porcelain Two-Handled Tureen of Saffron Rock-Lobster Bisque',
    lore: '灰港海事拍卖庆功宴招牌头汤，将深海岩龙虾壳慢火炒香熬出浓醇高汤，融入南洋藏红花丝与鲜奶油收浓，盛入青花边白瓷双耳汤盅并缀整段绯红虾尾。',
    entryKind: 'dish',
    sculptKind: 'saffron_lobster_seafood_bisque',
    boundsMax: { x: 0.18, y: 0.27, z: 0.165 },
    sourceMonsterIds: ['mon_pelagic_rock_lobster'],
    prepRequirements: [
      {
        stepId: 'lobster_shell_roast_and_strain',
        method: 'deshell',
        labelZh: '剔净虾鳃焙壳捣碎滤红油汤',
        checkSkill: '求生',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'gritty_shell_sediment',
        failureDescZh: '汤底混入细碎甲壳渣滓，口感涩口且增益下降',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 16,
      requiredIngredients: [
        { ingredientId: 'ing_pelagic_lobster_tail', qty: 2 },
        { ingredientId: 'ing_monsoon_saffron_threads', qty: 1 },
      ],
      optionalSeasonings: ['aged_sherry_splash', 'sweet_cream'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 820,
      satietyRestore: 58,
      hpRestore: 26,
      manaRestore: 16,
      durationMinutes: 50,
      statModifiers: { CON: 1, CHA: 1 },
      resistancesGranted: ['cold'],
      wellFedBuffId: 'buff_greyharbor_saffron_bisque',
      wellFedBuffNameZh: '金汤龙虾温润元气',
    },
    defaultTastingLineZh: '藏红花的金黄香气与龙虾膏的鲜甜融得恰到好处，连汤匙都舍不得放下！',
    tags: ['dish_tableware', 'lobster_bisque', 'porcelain_tureen', 'kingdom_greyharbor_south'],
  }),
  createAdmiraltyBanquetEntry({
    id: 'c4_gh_dish_sea_salt_lemon_oyster_ice_platter',
    name: '碎冰锡盘海盐青柠鲜生蚝拼盘',
    nameEn: 'Crushed-Ice Pewter Platter of Sea-Salt & Lemon Fresh Oysters',
    lore: '灰港潮间礁盘晨采鲜活大生蚝豪宴拼盘，高足雕花锡盘铺满晶莹碎海冰锁住鲜甜，撬开半壳的肥美蚝肉佐以粗粒海盐花与鲜切柠檬青柠角，清爽醒神。',
    entryKind: 'combo_feast',
    sculptKind: 'sea_salt_lemon_oyster_ice_platter',
    boundsMax: { x: 0.195, y: 0.21, z: 0.195 },
    sourceMonsterIds: ['mon_tidal_pearl_oyster'],
    prepRequirements: [
      {
        stepId: 'oyster_shuck_and_brine_rinse',
        method: 'deshell',
        labelZh: '沿闭壳肌精准开蚝并剔除碎壳与泥沙',
        checkSkill: '求生',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'mild_stomach_ache',
        failureDescZh: '开壳不净残留海水杂质，肠胃微感不适',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'iron_skillet',
      heatLevel: 'flash_boil',
      cookDurationSec: 6,
      requiredIngredients: [
        { ingredientId: 'ing_fresh_harbor_oyster', qty: 4 },
        { ingredientId: 'ing_bright_sea_lemon', qty: 1 },
      ],
      optionalSeasonings: ['fleur_de_sel', 'crushed_sea_ice'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 640,
      satietyRestore: 46,
      hpRestore: 20,
      manaRestore: 22,
      durationMinutes: 60,
      statModifiers: { WIS: 1, DEX: 1 },
      resistancesGranted: ['poison'],
      wellFedBuffId: 'buff_greyharbor_oyster_feast',
      wellFedBuffNameZh: '冰镇鲜蚝清冽灵思',
    },
    defaultTastingLineZh: '冰凉咸鲜的海水气息衬着柠檬清香滑入口中，整个人瞬间清醒振奋！',
    tags: ['dish_tableware', 'combo_feast', 'oyster_platter', 'kingdom_greyharbor_south'],
  }),

  // 11-12: Twin-Mast Armed Merchant Brigantine & Plain-Named Scarlet Macaw Companion Pet
  createGildedMerchantBrigantineEntry(),
  createHarborScarletMacawEntry(),
]);

if (DESCRIPTOR_METRICS_BY_ID.size !== GREYHARBOR_ADMIRALTY_ENTRIES.length) {
  const knownIds = new Set(GREYHARBOR_ADMIRALTY_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${GREYHARBOR_ADMIRALTY_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}
