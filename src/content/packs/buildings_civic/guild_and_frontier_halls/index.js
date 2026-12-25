/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/index.js
 * Track C Round C6 Agent 2 Asset Pack (Wave R4 V2 Sculpted): `pack_c6_guild_and_frontier_halls`
 * 24 modular adventurer guild, frontier domain governance/construction, and
 * secondary-profession workshop micro-voxel facilities under domain `buildings_civic`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  LeasablePremisesArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  GUILD_FRONTIER_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_GUILD_FRONTIER_MATERIAL_KEYS,
} from './guildFrontierSpecs.js';
import {
  VOXEL_SIZE_METERS,
  buildGuildFacilityVisual,
  computeGuildFacilityLayout,
  inspectFacilityMeshReliefMetrics,
} from './guildFrontierVoxelBuilder.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { upgradeGuildFrontierEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c6_guild_carpenter_sawmill_yard.js';
import * as _p2Mod1 from './r18_c6_guild_lord_council_chamber.js';
import * as _p2Mod2 from './r18_c6_guild_river_wharf_depot.js';
import * as _p2Mod3 from './r18_c6_guild_stone_windmill_gristmill.js';
import * as _p3s2Mod0 from './p3b_c6_guild_adventurer_mess_hall.js';
import * as _p3s2Mod1 from './p3b_c6_guild_appraisal_counter_hall.js';
import * as _p3s2Mod2 from './p3b_c6_guild_belltower_sentry_post.js';
import * as _p3s2Mod3 from './p3b_c6_guild_bounty_board_hall.js';
import * as _p3s2Mod4 from './p3b_c6_guild_caravan_customs_hall.js';
import * as _p3s2Mod5 from './p3b_c6_guild_cellar_brewhouse_hall.js';
import * as _p3s2Mod6 from './p3b_c6_guild_herb_kiln_drying_house.js';
import * as _p3s2Mod7 from './p3b_c6_guild_hotspring_bathhouse_inn.js';
import * as _p3s2Mod8 from './p3b_c6_guild_loom_indigo_dyeworks.js';
import * as _p3s2Mod9 from './p3b_c6_guild_mana_crystal_watchtower.js';
import * as _p3s2Mod10 from './p3b_c6_guild_mercenary_drill_hall.js';
import * as _p3s2Mod11 from './p3b_c6_guild_ranger_timber_watchpost.js';
import * as _p3s2Mod12 from './p3b_c6_guild_tannery_drying_shed.js';
import * as _p45Mod0 from './p4s2_alchemist_retort_workshop.js';
import * as _p45Mod1 from './p4s2_beast_tamer_paddock.js';
import * as _p45Mod2 from './p4s2_blacksmith_forge_yard.js';
import * as _p45Mod3 from './p4s2_frontier_camp_cabin.js';
import * as _p45Mod4 from './p4s2_homestead_timber_granary.js';
import * as _p45Mod5 from './p4s2_stabled_waystation_inn.js';
import * as _p45Mod6 from './p4s2_stonemason_ashlar_yard.js';

const PACK_ID = 'pack_c6_guild_and_frontier_halls';
const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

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

function assertNoForbiddenMetricsKeys(obj, label) {
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol property is forbidden on "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(keys[i])) {
      throw new TypeError(`Forbidden key "${label}.${keys[i]}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
  return keys;
}

function assertExactMetricsKeys(obj, allowedKeys, label) {
  const keys = assertNoForbiddenMetricsKeys(obj, label);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
}

function readPositiveSafeInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (!Number.isSafeInteger(val) || val <= 0) {
    throw new RangeError(`Expected positive safe integer for "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function readPositiveFinite(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
    throw new RangeError(`Expected positive finite number for "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function freezeMeasuredVec3(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid vector "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertExactMetricsKeys(raw, DESCRIPTOR_METRICS_AXIS_KEYS, label);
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

function freezeMeasuredBounds(rawBounds, label, id) {
  if (!isPlainMetricsObject(rawBounds)) {
    throw new TypeError(`Invalid bounds for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertExactMetricsKeys(rawBounds, DESCRIPTOR_METRICS_BOUNDS_KEYS, label);
  const min = freezeMeasuredVec3(readOwnMetricsData(rawBounds, 'min', `${label}.min`), `${label}.min`);
  const max = freezeMeasuredVec3(readOwnMetricsData(rawBounds, 'max', `${label}.max`), `${label}.max`);
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
  return Object.freeze({ min, max });
}

function validateMeasuredLod(rawLod, label, id) {
  if (!isPlainMetricsObject(rawLod)) {
    throw new TypeError(`Invalid LOD payload "${label}" for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertNoForbiddenMetricsKeys(rawLod, label);
  const bounds = freezeMeasuredBounds(readOwnMetricsData(rawLod, 'bounds', `${label}.bounds`), `${label}.bounds`, id);
  const buildHash = readOwnMetricsData(rawLod, 'buildHash', `${label}.buildHash`);
  if (typeof buildHash !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(buildHash)) {
    throw new TypeError(`Invalid buildHash at "${label}.buildHash" in ${PACK_ID} descriptorMetrics.json`);
  }
  const vertexCount = readPositiveSafeInt(rawLod, 'vertexCount', `${label}.vertexCount`);
  const quadCount = readPositiveSafeInt(rawLod, 'quadCount', `${label}.quadCount`);
  return { bounds, vertexCount, quadCount };
}

function buildDescriptorMetricsIndex(doc) {
  if (!isPlainMetricsObject(doc)) {
    throw new TypeError(`${PACK_ID} descriptorMetrics.json root must be a plain object`);
  }
  assertExactMetricsKeys(doc, DESCRIPTOR_METRICS_TOP_KEYS, '$');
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
    assertExactMetricsKeys(row, DESCRIPTOR_METRICS_ROW_KEYS, rowPath);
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
    const metricsPath = `${rowPath}.metrics`;
    const metrics = readOwnMetricsData(row, 'metrics', metricsPath);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    assertNoForbiddenMetricsKeys(metrics, metricsPath);
    const bounds = freezeMeasuredBounds(
      readOwnMetricsData(metrics, 'bounds', `${metricsPath}.bounds`),
      `${metricsPath}.bounds`,
      id
    );
    const declaredVertices = readPositiveSafeInt(metrics, 'declaredVertices', `${metricsPath}.declaredVertices`);
    const declaredPrimitives = readPositiveSafeInt(metrics, 'declaredPrimitives', `${metricsPath}.declaredPrimitives`);
    const declaredDrawCalls = readPositiveSafeInt(metrics, 'declaredDrawCalls', `${metricsPath}.declaredDrawCalls`);
    const voxelSizeMeters = readPositiveFinite(metrics, 'voxelSizeMeters', `${metricsPath}.voxelSizeMeters`);
    const lod0 = validateMeasuredLod(readOwnMetricsData(metrics, 'lod0', `${metricsPath}.lod0`), `${metricsPath}.lod0`, id);
    validateMeasuredLod(readOwnMetricsData(metrics, 'lod1', `${metricsPath}.lod1`), `${metricsPath}.lod1`, id);
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (
        Math.abs(bounds.min[axis] - lod0.bounds.min[axis]) > 1e-6 ||
        Math.abs(bounds.max[axis] - lod0.bounds.max[axis]) > 1e-6
      ) {
        throw new Error(`Mismatched bounds vs lod0.bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
      }
    }
    metricsById.set(
      id,
      Object.freeze({
        bounds,
        vertexCount: lod0.vertexCount,
        quadCount: lod0.quadCount,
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

function getMeasuredFacilityMetrics(entryId) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(entryId);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${entryId}" in ${PACK_ID}`);
  }
  return measured;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 1000) / 1000,
      y: Math.round(position.y * 1000) / 1000,
      z: Math.round(position.z * 1000) / 1000,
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

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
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
      min: Object.freeze({
        x: Math.round(minX * 1000) / 1000,
        y: Math.round(minY * 1000) / 1000,
        z: Math.round(minZ * 1000) / 1000,
      }),
      max: Object.freeze({
        x: Math.round(maxX * 1000) / 1000,
        y: Math.round(maxY * 1000) / 1000,
        z: Math.round(maxZ * 1000) / 1000,
      }),
    }),
  });
}

function buildFacilityColliders(spec, layout) {
  const { halfW, halfD, doorHalfVox, storyVox, partitionIz } = layout;
  const wallT = VOXEL_SIZE_METERS * 3;
  const wallTopY = Math.round(spec.stories * storyVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const doorHalfM = doorHalfVox * VOXEL_SIZE_METERS;
  const partZ = partitionIz * VOXEL_SIZE_METERS;
  const storyHeightM = storyVox * VOXEL_SIZE_METERS;

  return Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_back`,
      spec.id,
      0,
      'exterior_wall_back',
      -halfW,
      0,
      -halfD,
      halfW,
      wallTopY,
      -halfD + wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_left`,
      spec.id,
      0,
      'exterior_wall_left',
      -halfW,
      0,
      -halfD + wallT,
      -halfW + wallT,
      wallTopY,
      halfD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_right`,
      spec.id,
      0,
      'exterior_wall_right',
      halfW - wallT,
      0,
      -halfD + wallT,
      halfW,
      wallTopY,
      halfD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_front_left`,
      spec.id,
      0,
      'exterior_wall_front_left',
      -halfW,
      0,
      halfD - wallT,
      -doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_right`,
      spec.id,
      0,
      'exterior_wall_front_right',
      doorHalfM,
      0,
      halfD - wallT,
      halfW,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      -doorHalfM,
      layout.doorClearHeightM,
      halfD - wallT,
      doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_left`,
      spec.id,
      0,
      'interior_partition_left',
      -halfW + wallT,
      0,
      partZ,
      -0.75,
      storyHeightM,
      partZ + VOXEL_SIZE_METERS * 2
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_right`,
      spec.id,
      0,
      'interior_partition_right',
      0.75,
      0,
      partZ,
      halfW - wallT,
      storyHeightM,
      partZ + VOXEL_SIZE_METERS * 2
    ),
  ]);
}

function buildFacilityFloors(spec, layout, indexSeed) {
  const ownerNum = 9600 + indexSeed;
  const storyHeightM = layout.storyVox * VOXEL_SIZE_METERS;
  const spans = [];

  for (let f = 0; f < spec.stories; f += 1) {
    const topY = Math.round(f * storyHeightM * 1000) / 1000;
    const bottomY = f === 0 ? layout.bounds.min.y : Math.round((topY - 0.22) * 1000) / 1000;
    spans.push(
      Object.freeze({
        id: ownerNum * 10 + f + 1,
        domainId: 0,
        floorId: f,
        ownerId: ownerNum,
        bottomY,
        topY,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      })
    );
  }
  return Object.freeze(spans);
}

function buildFacilityPortalsAndRooms(spec, layout) {
  const { halfW, halfD, doorClearWidthM, doorClearHeightM, storyVox, partitionIz } = layout;
  const storyHeightM = storyVox * VOXEL_SIZE_METERS;
  const partZ = partitionIz * VOXEL_SIZE_METERS;
  const mainPortalId = `${spec.id}_portal_main_entrance`;
  const innerPortalId = `${spec.id}_portal_partition`;

  const portals = [
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 0.5 * 1000) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: innerPortalId,
      fromRoom: 1,
      toRoom: 2,
      center: Object.freeze({ x: 0, y: 1.15, z: Math.round((partZ + 0.11) * 1000) / 1000 }),
      normal: Object.freeze({ x: 0, y: 0, z: -1 }),
      width: 1.5,
      height: 2.3,
      thresholdY: 0,
      doorState: 'open',
    }),
  ];

  const rooms = [
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: Math.round(storyHeightM * 0.5 * 1000) / 1000, z: Math.round(((halfD + partZ) * 0.5) * 1000) / 1000 }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.5) * 1000) / 1000,
          y: Math.round((storyHeightM * 0.5) * 1000) / 1000,
          z: Math.max(0.75, Math.round(((halfD - partZ) * 0.5 - 0.25) * 1000) / 1000),
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([2, 3, 4, 5]),
      adjacentPortals: Object.freeze([mainPortalId, innerPortalId]),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: Math.round(storyHeightM * 0.5 * 1000) / 1000, z: Math.round(((-halfD + partZ) * 0.5) * 1000) / 1000 }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.5) * 1000) / 1000,
          y: Math.round((storyHeightM * 0.5) * 1000) / 1000,
          z: Math.max(0.75, Math.round(((partZ + halfD) * 0.5 - 0.25) * 1000) / 1000),
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3]),
      adjacentPortals: Object.freeze([innerPortalId]),
    }),
  ];

  return {
    portals: Object.freeze(portals),
    rooms: Object.freeze(rooms),
  };
}

function buildFacilitySockets(spec, layout) {
  const sb = layout.signboardLocalOffset;
  const { halfD } = layout;

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_guild_main_entrance`,
      socketRole: 'guild_main_entrance',
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_or_exit_guild_facility',
      approachLocal: makeSocketTransform('entrance_approach', { x: 0, y: 0, z: halfD + 1.1 }, Math.PI),
      contactLocal: makeSocketTransform('entrance_contact', { x: 0, y: 0, z: halfD }, Math.PI),
      exitLocal: makeSocketTransform('entrance_exit', { x: 0, y: 0, z: halfD - 0.9 }, Math.PI),
      actorAnchor: 'root',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_guild_service_station`,
      socketRole: 'guild_service_station',
      entityId: spec.id,
      floorId: 0,
      actionId: 'interact_guild_or_craft_counter',
      approachLocal: makeSocketTransform('service_approach', { x: -1.25, y: 0, z: 0.75 }, Math.PI),
      contactLocal: makeSocketTransform('service_contact', { x: -1.25, y: 0.25, z: 0 }, 0),
      exitLocal: makeSocketTransform('service_exit', { x: -0.5, y: 0, z: 0.75 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_guild_sign_plaque`,
      socketRole: 'guild_sign_plaque',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_facility_signboard',
      approachLocal: makeSocketTransform('sign_approach', { x: sb.x, y: 0, z: sb.z + 0.8 }, Math.PI),
      contactLocal: makeSocketTransform('sign_contact', { x: sb.x, y: sb.y, z: sb.z }, 0),
      exitLocal: makeSocketTransform('sign_exit', { x: sb.x, y: 0, z: sb.z + 1.0 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.1,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function createPolymorphicFacilityInstance(spec, layout) {
  const storyHeightM = Math.round(layout.storyVox * VOXEL_SIZE_METERS * 1000) / 1000;

  if (spec.baseClass === 'ArchitecturalComplexBase') {
    const walkableFloors = [];
    for (let s = 0; s <= spec.stories; s += 1) {
      walkableFloors.push({
        minX: -layout.halfW,
        maxX: layout.halfW,
        minZ: -layout.halfD,
        maxZ: layout.halfD,
        y: Math.round(s * storyHeightM * 1000) / 1000,
        label: `floor_${s}`,
      });
    }
    return new ArchitecturalComplexBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      category: spec.complexCategory || 'town',
      factionId: 'wayfarer_guild',
      biomeKey: 'river_gorge',
      worldPos: { x: 0, y: 0, z: 0 },
      footprintRadius: Math.ceil(Math.max(layout.halfW, layout.halfD) + 3),
      discoveredOnStart: true,
      floors: walkableFloors,
      stairsAndLadders: [
        {
          id: `${spec.id}_main_stair`,
          kind: 'stair',
          fromFloor: 0,
          toFloor: 1,
          bottomY: 0,
          topY: storyHeightM,
        },
      ],
    });
  }

  if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
    const isCommercial = spec.premisesCategory !== 'courtyard_cottage';
    const gridW = Math.max(8, Math.round(layout.widthM / 0.75));
    const gridD = Math.max(8, Math.round(layout.depthM / 0.75));
    return new LeasablePremisesArchetypeBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      premisesCategory: spec.premisesCategory,
      isCommercialAllowed: isCommercial,
      isResidentialAllowed: true,
      weeklyRentGp: spec.weeklyRentGp,
      securityDepositGp: spec.weeklyRentGp * 2,
      minLeaseWeeks: 1,
      weeklyUpkeepGp: Math.max(3, Math.round(spec.weeklyRentGp * 0.12)),
      landlordNpcId: spec.landlordNpcId,
      strictRentBounds: true,
      interiorGridSpec: {
        gridW,
        gridD,
        ceilingH: storyHeightM,
        cellSizeM: 0.75,
        entranceCell: { x: Math.floor(gridW * 0.5), z: gridD - 1 },
      },
      signboardAnchorSpec: {
        localOffset: layout.signboardLocalOffset,
        yawRad: 0,
        vacantPlaqueTextZh: `${spec.name}招租—周租${spec.weeklyRentGp}金`,
        defaultShopPlaqueZh: `${spec.name}执业铁牌`,
      },
      workstationAndTrafficSpec: {
        maxWorkstationSlots: isCommercial ? 5 : 1,
        maxStaffHeadcount: isCommercial ? 4 : 1,
        baseDailyCustomerFootfall: isCommercial ? 18 : 0,
        maxConcurrentPatrons: isCommercial ? 10 : 4,
        avgSpendPerCustomerGp: isCommercial ? 2.5 : 0.4,
      },
    });
  }

  return new ArchitecturalBuildingBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: `icon_${spec.id}`,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole || 'guild_facility',
    voxelSize: VOXEL_SIZE_METERS,
    stories: spec.stories,
    hasDormers: true,
    hasChimney: true,
    windowStyle: spec.windowStyle || 'mullioned',
  });
}

function createGuildFacilityEntryDescriptor(spec, indexSeed) {
  const layout = computeGuildFacilityLayout(spec, getMeasuredFacilityMetrics(spec.id));
  const colliders = buildFacilityColliders(spec, layout);
  const floors = buildFacilityFloors(spec, layout, indexSeed);
  const { portals, rooms } = buildFacilityPortalsAndRooms(spec, layout);
  const interactionSockets = buildFacilitySockets(spec, layout);
  const cap = ASSET_BUDGETS[spec.category];

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_GUILD_FRONTIER_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_GUILD_FRONTIER_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([
      SHARED_GUILD_FRONTIER_MATERIAL_KEYS[2],
      SHARED_GUILD_FRONTIER_MATERIAL_KEYS[3],
      SHARED_GUILD_FRONTIER_MATERIAL_KEYS[4],
    ]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(cap.maxPrimitives, layout.declaredPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(cap.maxVertices, layout.declaredVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: layout.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_GUILD_FRONTIER_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: layout.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole || spec.premisesCategory || spec.complexCategory || 'guild_hall',
    polityId: spec.polityId,
    stories: spec.stories,
    massingTopology: spec.massingTopology,
    signatureFeature: spec.signatureFeature,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: layout.doorClearWidthM,
    doorClearHeightM: layout.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,

    createInstance() {
      return createPolymorphicFacilityInstance(spec, layout);
    },

    buildVisual(ctx = {}) {
      return buildGuildFacilityVisual(spec, ctx);
    },
  });
}

export const GUILD_AND_FRONTIER_HALL_ENTRIES = Object.freeze(
  GUILD_FRONTIER_SPECS.map((spec, idx) => upgradeGuildFrontierEntry(createGuildFacilityEntryDescriptor(spec, idx + 1)))
);

if (DESCRIPTOR_METRICS_BY_ID.size !== GUILD_FRONTIER_SPECS.length) {
  const knownIds = new Set(GUILD_FRONTIER_SPECS.map((spec) => spec.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${GUILD_FRONTIER_SPECS.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'buildings_civic',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'ArchitecturalBuildingBase',
    'ArchitecturalComplexBase',
    'LeasablePremisesArchetypeBase',
  ]),
  lazyLoadable: true,
  entries: GUILD_AND_FRONTIER_HALL_ENTRIES,

  async load(scope = null) {
    const instances = GUILD_AND_FRONTIER_HALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function') {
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
      entries: GUILD_AND_FRONTIER_HALL_ENTRIES,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('[pack_c6_guild_and_frontier_halls] registerInto requires a WorldContentRegistry');
    }
    let count = 0;
    for (const entry of GUILD_AND_FRONTIER_HALL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalComplexBase') {
        registry.registerArchitecturalComplex(inst);
      } else if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
        registry.registerLeasablePremisesArchetype(inst);
      } else {
        registry.registerBuildingArchetype(inst);
      }
      count += 1;
    }
    return count;
  },
});

export {
  GUILD_FRONTIER_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_GUILD_FRONTIER_MATERIAL_KEYS,
  inspectFacilityMeshReliefMetrics,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c6_guild_carpenter_sawmill_yard: Object.freeze({ mod: _p2Mod0, vs: 0.0625, span: Object.freeze([192, 160, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5938, y: 0.0, z: -4.4063 }), max: Object.freeze({ x: 5.5938, y: 10.0, z: 4.4063 }) }), kineticParts: [{"node": "sawmill_drive_waterwheel", "mode": "spin", "axis": [1, 0, 0]}, {"node": "sawmill_carriage_hoist", "mode": "actuator", "axis": [0, 1, 0]}, {"node": "sawmill_yard_gate_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c6_guild_lord_council_chamber: Object.freeze({ mod: _p2Mod1, vs: 0.0625, span: Object.freeze([176, 182, 186]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1563, y: 0.0, z: -5.5938 }), max: Object.freeze({ x: 5.1563, y: 10.75, z: 5.5938 }) }), kineticParts: [{"node": "council_chamber_summon_bell", "mode": "oscillate", "axis": [1, 0, 0], "pivot": [0.125, 10.0625, -1.3125], "amplitude": 0.34, "speed": 1.6}, {"node": "council_chamber_crest_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0.125, 10.6875, -1.3125], "speed": 0.55}, {"node": "council_chamber_front_door", "mode": "actuator", "travel": "rotate", "axis": [0, 1, 0], "pivot": [-1.3438, 0.6875, 1.8438], "amplitude": 0.45, "speed": 0.75}] }),
  c6_guild_river_wharf_depot: Object.freeze({ mod: _p2Mod2, vs: 0.125, span: Object.freeze([112, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5625, y: 0.0, z: -5.75 }), max: Object.freeze({ x: 5.5625, y: 11.125, z: 5.75 }) }), kineticParts: [{"node": "wharf_depot_cargo_crane", "mode": "oscillate", "axis": [0, 1, 0]}, {"node": "wharf_depot_hoist_drum", "mode": "spin", "axis": [1, 0, 0]}] }),
  c6_guild_stone_windmill_gristmill: Object.freeze({ mod: _p2Mod3, vs: 0.125, span: Object.freeze([148, 144, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -7.5, y: 0.0, z: -4.8125 }), max: Object.freeze({ x: 7.5, y: 15.75, z: 4.8125 }) }), kineticParts: [{"node": "gristmill_windmill_rotor", "mode": "rotate", "axis": [0, 0, 1]}, {"node": "gristmill_cap_fantail", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c6_guild_adventurer_mess_hall: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([148, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.25, y: 0.0, z: -4.65 }), max: Object.freeze({ x: 6.25, y: 10.8, z: 4.65 }) }), kineticParts: [{"node": "cauldron_porch_sign", "kind": "cauldron_porch_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 2.9, 4], "amplitude": 0.18, "periodSec": 4.1, "phase": 0.2}, {"node": "mess_cupola_vane", "kind": "mess_cupola_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 10.4, 0], "amplitude": 0.85, "periodSec": 7.9, "phase": 1.1}], furnishingMeta: {"buildingRole": "guild_mess_hall", "storageProfile": {"kind": "mess_hall_larder", "slots": 24}, "interactionSockets": [{"id": "socket_mess_hall_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.6}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.6}}}, {"id": "socket_kitchen_serving_counter", "role": "counter", "approachLocal": {"position": {"x": -2.8, "y": 0, "z": -1.2}}, "contactLocal": {"position": {"x": -2.8, "y": 0, "z": -1.8}}, "exitLocal": {"position": {"x": -2.8, "y": 0, "z": -1}}}, {"id": "socket_roasting_hearth_station", "role": "station", "approachLocal": {"position": {"x": -3.8, "y": 0, "z": -0.3}}, "contactLocal": {"position": {"x": -4.4, "y": 0, "z": -0.3}}, "exitLocal": {"position": {"x": -3.4, "y": 0, "z": -0.3}}}, {"id": "socket_mess_larder_storage", "role": "storage", "approachLocal": {"position": {"x": -2.6, "y": 3.2, "z": -2}}, "contactLocal": {"position": {"x": -2.6, "y": 3.2, "z": -2.6}}, "exitLocal": {"position": {"x": -2.6, "y": 3.2, "z": -1.6}}}, {"id": "socket_cauldron_porch_sign", "role": "control", "part": "cauldron_porch_sign", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.6}}}, {"id": "socket_mess_cupola_vane", "role": "control", "part": "mess_cupola_vane", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": 1.2}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": 0.8}}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": 1.6}}}]} }),
  c6_guild_appraisal_counter_hall: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([152, 128, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.04, y: 0.0, z: -4.12 }), max: Object.freeze({ x: 5.04, y: 10.24, z: 4.12 }) }), kineticParts: [{"id": "appraisal_guild_door", "node": "appraisal_guild_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.88, 0.24, 3.04], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.7}, {"id": "appraisal_balance_crest", "node": "appraisal_balance_crest", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0.08, 3.44, 3.76], "amplitudeRad": 0.14, "speedRadPerSec": 1.6}, {"id": "appraisal_lantern_vane", "node": "appraisal_lantern_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0.08, 9.52, -0.24], "speedRadPerSec": 0.42}], furnishingMeta: {"category": "guild_appraisal_counter_hall", "stories": 2, "floors": 2, "storageProfile": {"kind": "relic_appraisal_vault", "slots": 20}, "interactionSockets": [{"id": "sock_south_appraisal_portal", "kind": "portal", "position": {"x": 0.08, "y": 0.16, "z": 3.2}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.56}}, "facingDeg": 180}, {"id": "sock_guild_balance_crest", "kind": "control", "position": {"x": 0.08, "y": 0.16, "z": 3.84}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.84}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4.32}}, "facingDeg": 180}, {"id": "sock_appraisal_counter", "kind": "counter", "position": {"x": -0.32, "y": 0.16, "z": -0.32}, "approachLocal": {"position": {"x": -0.32, "y": 0.16, "z": 0.48}}, "contactLocal": {"position": {"x": -0.32, "y": 0.16, "z": -0.32}}, "exitLocal": {"position": {"x": -0.32, "y": 0.16, "z": 0.64}}, "facingDeg": 0}, {"id": "sock_ground_relic_showcase", "kind": "storage", "position": {"x": -3.36, "y": 0.16, "z": 0.8}, "approachLocal": {"position": {"x": -2.56, "y": 0.16, "z": 0.8}}, "contactLocal": {"position": {"x": -3.36, "y": 0.16, "z": 0.8}}, "exitLocal": {"position": {"x": -2.4, "y": 0.16, "z": 1.12}}, "facingDeg": 270}, {"id": "sock_upper_appraisal_strongbox", "kind": "storage", "position": {"x": -3.2, "y": 3.28, "z": 0}, "approachLocal": {"position": {"x": -2.4, "y": 3.28, "z": 0}}, "contactLocal": {"position": {"x": -3.2, "y": 3.28, "z": 0}}, "exitLocal": {"position": {"x": -2.24, "y": 3.28, "z": 0.32}}, "facingDeg": 270}]} }),
  c6_guild_belltower_sentry_post: Object.freeze({ mod: _p3s2Mod2, vs: 0.08, span: Object.freeze([128, 198, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -3.96, y: 0.0, z: -4.04 }), max: Object.freeze({ x: 3.96, y: 15.6, z: 4.04 }) }), kineticParts: [{"node": "guild_bronze_alarm_bell", "mode": "hinge", "axis": [1, 0, 0], "pivot": [0, 9.36, 0], "amplitude": 0.24, "speed": 1.35}], furnishingMeta: {"interactionSockets": [{"id": "sentry_south_arch_door_socket", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.24}}}, {"id": "belfry_alarm_bell_pull_socket", "part": "guild_bronze_alarm_bell", "approachLocal": {"position": {"x": 0, "y": 6.24, "z": 1.76}}, "contactLocal": {"position": {"x": 0, "y": 6.24, "z": 1.12}}, "exitLocal": {"position": {"x": 0, "y": 6.24, "z": 1.92}}}, {"id": "checkpoint_duty_desk_socket", "approachLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.8}}, "contactLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.16}}, "exitLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.96}}}, {"id": "watchroom_gear_bench_socket", "approachLocal": {"position": {"x": 0.08, "y": 3.2, "z": 2.24}}, "contactLocal": {"position": {"x": 0.08, "y": 3.2, "z": 2.72}}, "exitLocal": {"position": {"x": 0.08, "y": 3.2, "z": 2.08}}}, {"id": "belfry_signal_lantern_socket", "approachLocal": {"position": {"x": 0, "y": 6.24, "z": 2.56}}, "contactLocal": {"position": {"x": 0, "y": 7.68, "z": 3.2}}, "exitLocal": {"position": {"x": 0, "y": 6.24, "z": 2.4}}}]} }),
  c6_guild_bounty_board_hall: Object.freeze({ mod: _p3s2Mod3, vs: 0.1, span: Object.freeze([132, 106, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -5.75, y: 0.0, z: -4.95 }), max: Object.freeze({ x: 5.75, y: 10.6, z: 4.95 }) }), kineticParts: [], furnishingMeta: {"culture": "morningstar", "wealthTier": 3, "theme": "guild_bounty_board_hall", "interactionSockets": [{"id": "sock_guild_south_portal", "kind": "door_entry", "label": "公会悬赏大厅正门", "approachLocal": {"position": {"x": 0.2, "y": 0, "z": 3.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.2, "y": 0, "z": 2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.2, "y": 0, "z": 1.7}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_porch_bounty_notice_board", "kind": "text_lectern", "label": "门廊巨型悬赏告示木牌", "approachLocal": {"position": {"x": -2.9, "y": 0, "z": 4.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.9, "y": 1.4, "z": 3.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.9, "y": 0, "z": 4.5}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_clerk_bounty_ledger", "kind": "clue_desk", "label": "一层书记官赏金核验柜台", "approachLocal": {"position": {"x": 2, "y": 0, "z": -1.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 2, "y": 0.9, "z": -2.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 2, "y": 0, "z": -1.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_porch_bounty_lanterns", "kind": "hearth_light", "label": "告示牌暖光提灯与西墙石壁炉", "approachLocal": {"position": {"x": -3.6, "y": 0, "z": -0.7}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -4.4, "y": 0.6, "z": -0.7}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -3.4, "y": 0, "z": -0.7}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_hunter_briefing_table", "kind": "workstation", "label": "二层猎手简报与装备整备桌", "approachLocal": {"position": {"x": 0.2, "y": 3.4, "z": 0.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.2, "y": 4.2, "z": -0.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.2, "y": 3.4, "z": 0.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_hunter_rest_bench", "kind": "bed_rest", "label": "二层值班赏金猎手休憩榻", "approachLocal": {"position": {"x": -2.8, "y": 3.4, "z": 0.5}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.7, "y": 3.9, "z": 0.5}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -2.6, "y": 3.4, "z": 0.5}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}]} }),
  c6_guild_caravan_customs_hall: Object.freeze({ mod: _p3s2Mod4, vs: 0.1, span: Object.freeze([160, 112, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -6.85, y: 0.0, z: -4.75 }), max: Object.freeze({ x: 6.85, y: 10.7, z: 4.75 }) }), kineticParts: [{"node": "customs_balance_beam", "kind": "customs_balance_beam", "mode": "rotate", "axis": [0, 0, 1], "pivot": [4.6, 2.8, -0.4], "amplitude": 0.08, "periodSec": 5.2, "phase": 0}, {"node": "customs_gate_barrier", "kind": "customs_gate_barrier", "mode": "rotate", "axis": [0, 0, 1], "pivot": [6, 1.2, 3.9], "amplitude": 0.14, "periodSec": 6.4, "phase": 0.85}], furnishingMeta: {"buildingRole": "customs_tax_hall", "storageProfile": {"kind": "customs_tariff_strongbox", "slots": 24}, "interactionSockets": [{"id": "socket_customs_hall_south_portal", "role": "entrance", "approachLocal": {"position": {"x": -1.8, "y": 0, "z": 4.8}}, "contactLocal": {"position": {"x": -1.8, "y": 0, "z": 3.8}}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": 2.8}}}, {"id": "socket_customs_declaration_counter", "role": "counter", "approachLocal": {"position": {"x": -3.4, "y": 0, "z": -0.8}}, "contactLocal": {"position": {"x": -3.4, "y": 0, "z": -1.4}}, "exitLocal": {"position": {"x": -3.4, "y": 0, "z": -0.6}}}, {"id": "socket_caravan_weighbridge_station", "role": "station", "approachLocal": {"position": {"x": 4.6, "y": 0, "z": 0.4}}, "contactLocal": {"position": {"x": 4.6, "y": 0, "z": -0.4}}, "exitLocal": {"position": {"x": 4.6, "y": 0, "z": 1}}}, {"id": "socket_tariff_strongbox_storage", "role": "storage", "approachLocal": {"position": {"x": -4.4, "y": 3.4, "z": -2}}, "contactLocal": {"position": {"x": -4.4, "y": 3.4, "z": -2.6}}, "exitLocal": {"position": {"x": -4.4, "y": 3.4, "z": -1.8}}}, {"id": "socket_customs_balance_beam", "role": "control", "part": "customs_balance_beam", "approachLocal": {"position": {"x": 4.6, "y": 0, "z": 0.2}}, "contactLocal": {"position": {"x": 4.6, "y": 0, "z": -0.4}}, "exitLocal": {"position": {"x": 4.6, "y": 0, "z": 0.6}}}, {"id": "socket_customs_gate_barrier", "role": "control", "part": "customs_gate_barrier", "approachLocal": {"position": {"x": 6, "y": 0, "z": 4.5}}, "contactLocal": {"position": {"x": 6, "y": 0, "z": 4.1}}, "exitLocal": {"position": {"x": 6, "y": 0, "z": 4.7}}}]} }),
  c6_guild_cellar_brewhouse_hall: Object.freeze({ mod: _p3s2Mod5, vs: 0.08, span: Object.freeze([152, 128, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.24 }), max: Object.freeze({ x: 5.0, y: 10.24, z: 4.24 }) }), kineticParts: [{"id": "brewhouse_oak_door", "node": "brewhouse_oak_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.88, 0.24, 3.04], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.7}, {"id": "brewhouse_barrel_sign", "node": "brewhouse_barrel_sign", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0.08, 3.44, 3.76], "amplitudeRad": 0.14, "speedRadPerSec": 1.6}, {"id": "brewhouse_kiln_vane", "node": "brewhouse_kiln_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0.08, 9.52, -0.24], "speedRadPerSec": 0.44}], furnishingMeta: {"category": "guild_cellar_brewhouse_hall", "stories": 2, "floors": 2, "storageProfile": {"kind": "brewhouse_cask_cellar", "slots": 24}, "interactionSockets": [{"id": "sock_south_brewhouse_portal", "kind": "portal", "position": {"x": 0.08, "y": 0.16, "z": 3.2}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.56}}, "facingDeg": 180}, {"id": "sock_copper_mash_tun", "kind": "station", "position": {"x": -1.76, "y": 0.16, "z": -1.76}, "approachLocal": {"position": {"x": -1.76, "y": 0.16, "z": -0.96}}, "contactLocal": {"position": {"x": -1.76, "y": 0.16, "z": -1.76}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": -0.8}}, "facingDeg": 0}, {"id": "sock_barrel_sign", "kind": "control", "position": {"x": 0.08, "y": 0.16, "z": 3.84}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.84}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 4.32}}, "facingDeg": 180}, {"id": "sock_cellar_racks", "kind": "storage", "position": {"x": -3.2, "y": 0.16, "z": 1.44}, "approachLocal": {"position": {"x": -2.4, "y": 0.16, "z": 1.44}}, "contactLocal": {"position": {"x": -3.2, "y": 0.16, "z": 1.44}}, "exitLocal": {"position": {"x": -2.24, "y": 0.16, "z": 1.44}}, "facingDeg": 270}, {"id": "sock_malt_loft_bins", "kind": "storage", "position": {"x": -3.2, "y": 3.28, "z": 0}, "approachLocal": {"position": {"x": -2.4, "y": 3.28, "z": 0}}, "contactLocal": {"position": {"x": -3.2, "y": 3.28, "z": 0}}, "exitLocal": {"position": {"x": -2.24, "y": 3.28, "z": 0.32}}, "facingDeg": 270}]} }),
  c6_guild_herb_kiln_drying_house: Object.freeze({ mod: _p3s2Mod6, vs: 0.1, span: Object.freeze([132, 116, 106]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 5.7, y: 10.9, z: 4.4 }) }), kineticParts: [], furnishingMeta: {"culture": "morningstar", "wealthTier": 2, "theme": "guild_herb_kiln_drying_house", "interactionSockets": [{"id": "sock_kiln_south_portal", "kind": "door_entry", "label": "药草烘干房南向收草正门", "approachLocal": {"position": {"x": 0.3, "y": 0, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.3, "y": 0, "z": 2.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.3, "y": 0, "z": 2.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_charcoal_herb_kiln", "kind": "workstation", "label": "西侧圆锥红砖草药烘干炭窑", "approachLocal": {"position": {"x": -3, "y": 0, "z": -0.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.7, "y": 0.8, "z": -0.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -2.8, "y": 0, "z": -0.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_kiln_ember_lanterns", "kind": "hearth_light", "label": "炭窑余烬与门廊草药灯笼", "approachLocal": {"position": {"x": 1.5, "y": 0, "z": 4.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 1.5, "y": 1.6, "z": 4.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1.5, "y": 0, "z": 4.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_herb_sorting_tally", "kind": "text_lectern", "label": "药草收储分拣牌匾", "approachLocal": {"position": {"x": -1.8, "y": 0, "z": 1.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.8, "y": 0.8, "z": 0.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": 1.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_loft_drying_ledger", "kind": "clue_desk", "label": "二层草药批次与火候手札案", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": -1.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 4.2, "z": -2.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": -1.7}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_herbalist_loft_cot", "kind": "bed_rest", "label": "二层守窑草药师木榻", "approachLocal": {"position": {"x": -2, "y": 3.4, "z": 1.1}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3, "y": 3.9, "z": 1.1}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.8, "y": 3.4, "z": 1.1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}]} }),
  c6_guild_hotspring_bathhouse_inn: Object.freeze({ mod: _p3s2Mod7, vs: 0.08, span: Object.freeze([168, 124, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.96, y: 0.0, z: -4.32 }), max: Object.freeze({ x: 5.96, y: 9.92, z: 4.32 }) }), kineticParts: [{"id": "bathhouse_cedar_door", "node": "bathhouse_cedar_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-2.32, 0.24, 3.2], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.7}, {"id": "bathhouse_spout_shishi", "node": "bathhouse_spout_shishi", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [4.24, 1.12, -2.24], "amplitudeRad": 0.24, "speedRadPerSec": 1.2}, {"id": "bathhouse_ridge_vane", "node": "bathhouse_ridge_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [-1.36, 9.36, -0.24], "speedRadPerSec": 0.38}], furnishingMeta: {"category": "guild_hotspring_bathhouse_inn", "stories": 2, "floors": 2, "storageProfile": {"kind": "bathhouse_linen_lockers", "slots": 16}, "interactionSockets": [{"id": "sock_south_bathhouse_portal", "kind": "portal", "position": {"x": -1.36, "y": 0.16, "z": 3.36}, "approachLocal": {"position": {"x": -1.36, "y": 0.16, "z": 4.16}}, "contactLocal": {"position": {"x": -1.36, "y": 0.16, "z": 3.36}}, "exitLocal": {"position": {"x": -1.36, "y": 0.16, "z": 2.72}}, "facingDeg": 180}, {"id": "sock_thermal_pool_spout", "kind": "water", "position": {"x": 3.12, "y": 0.16, "z": -0.24}, "approachLocal": {"position": {"x": 2.24, "y": 0.16, "z": -0.24}}, "contactLocal": {"position": {"x": 3.12, "y": 0.16, "z": -0.24}}, "exitLocal": {"position": {"x": 2.08, "y": 0.16, "z": -0.24}}, "facingDeg": 90}, {"id": "sock_inn_reception_counter", "kind": "counter", "position": {"x": -1.76, "y": 0.16, "z": 0.64}, "approachLocal": {"position": {"x": -1.76, "y": 0.16, "z": 1.44}}, "contactLocal": {"position": {"x": -1.76, "y": 0.16, "z": 0.64}}, "exitLocal": {"position": {"x": -1.76, "y": 0.16, "z": 1.6}}, "facingDeg": 0}, {"id": "sock_changing_robe_cubbies", "kind": "storage", "position": {"x": 0.8, "y": 0.16, "z": 1.92}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 1.92}}, "contactLocal": {"position": {"x": 0.8, "y": 0.16, "z": 1.92}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": 1.6}}, "facingDeg": 90}, {"id": "sock_guest_loft_linen_chest", "kind": "storage", "position": {"x": 0.96, "y": 3.28, "z": -0.16}, "approachLocal": {"position": {"x": 0.16, "y": 3.28, "z": -0.16}}, "contactLocal": {"position": {"x": 0.96, "y": 3.28, "z": -0.16}}, "exitLocal": {"position": {"x": 0, "y": 3.28, "z": 0.16}}, "facingDeg": 90}]} }),
  c6_guild_loom_indigo_dyeworks: Object.freeze({ mod: _p3s2Mod8, vs: 0.1, span: Object.freeze([140, 108, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.95, y: 0.0, z: -4.45 }), max: Object.freeze({ x: 5.95, y: 10.5, z: 4.45 }) }), kineticParts: [], furnishingMeta: {"style": "guild_indigo_dyeworks_and_loom_hall", "interactionSockets": [{"id": "door_south_main", "kind": "door", "label": "染坊正门", "approachLocal": {"position": {"x": -1, "y": 0.2, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1, "y": 0.2, "z": 3.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1, "y": 0.2, "z": 2.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "station_indigo_dye_vat", "kind": "station", "label": "靛蓝浸染石缸", "approachLocal": {"position": {"x": 3.6, "y": 0.2, "z": -2.1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 4, "y": 0.9, "z": -2.1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 3.5, "y": 0.2, "z": -2.1}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "water_rinse_vat", "kind": "water", "label": "庭院漂洗水槽", "approachLocal": {"position": {"x": 3.6, "y": 0.2, "z": 1.5}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 4, "y": 0.8, "z": 1.5}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 3.5, "y": 0.2, "z": 1.5}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "station_heavy_loom", "kind": "station", "label": "二层重型织布机", "approachLocal": {"position": {"x": -0.5, "y": 3.4, "z": -0.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -0.5, "y": 4.4, "z": -1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -0.5, "y": 3.4, "z": 0}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "light_dye_boiler", "kind": "light", "label": "煮染炉灶与工坊提灯", "approachLocal": {"position": {"x": 2, "y": 0.2, "z": -2.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 2, "y": 0.8, "z": -2.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 2, "y": 0.2, "z": -2.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "text_dye_ledger", "kind": "text", "label": "染缸配比与布匹账台", "approachLocal": {"position": {"x": 0.8, "y": 0.2, "z": 1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 1.6, "y": 1, "z": 1.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.6, "y": 0.2, "z": 1.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}], "props": ["twin_indigo_dye_vats", "courtyard_timber_drying_racks", "ne_copper_dye_boiler_hearth", "dyed_cloth_bolt_racks", "dye_batch_ledger_counter", "heavy_timber_weaving_looms", "weaver_benches", "guild_hanging_chandeliers"]} }),
  c6_guild_mana_crystal_watchtower: Object.freeze({ mod: _p3s2Mod9, vs: 0.08, span: Object.freeze([128, 198, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -3.88, y: 0.0, z: -4.08 }), max: Object.freeze({ x: 3.88, y: 15.44, z: 4.08 }) }), kineticParts: [{"node": "mana_crystal_focus_ring", "mode": "spin", "axis": [0, 1, 0], "pivot": [0, 8.8, 0], "speed": 0.72}], furnishingMeta: {"interactionSockets": [{"id": "watchtower_south_arch_door_socket", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.24}}}, {"id": "mana_focus_ring_control_socket", "part": "mana_crystal_focus_ring", "approachLocal": {"position": {"x": 0, "y": 6.24, "z": 1.6}}, "contactLocal": {"position": {"x": 0, "y": 6.24, "z": 0.8}}, "exitLocal": {"position": {"x": 0, "y": 6.24, "z": 1.76}}}, {"id": "ward_calibration_desk_socket", "approachLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.8}}, "contactLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.16}}, "exitLocal": {"position": {"x": 1.6, "y": 0.16, "z": 0.96}}}, {"id": "arcane_lens_workbench_socket", "approachLocal": {"position": {"x": 0.08, "y": 3.2, "z": 2.24}}, "contactLocal": {"position": {"x": 0.08, "y": 3.2, "z": 2.72}}, "exitLocal": {"position": {"x": 0.08, "y": 3.2, "z": 2.08}}}, {"id": "mana_beacon_crystal_light_socket", "approachLocal": {"position": {"x": 0, "y": 6.24, "z": 2.4}}, "contactLocal": {"position": {"x": 0, "y": 7.52, "z": 3.2}}, "exitLocal": {"position": {"x": 0, "y": 6.24, "z": 2.24}}}]} }),
  c6_guild_mercenary_drill_hall: Object.freeze({ mod: _p3s2Mod10, vs: 0.0625, span: Object.freeze([154, 126, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1563, y: 0, z: -4.3438 }), max: Object.freeze({ x: 5.1563, y: 9.6875, z: 4.3438 }) }), kineticParts: [{"id": "drill_hall_iron_door", "node": "drill_hall_iron_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.96, 0.24, 3.04], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.6}, {"id": "drill_sparring_dummy", "node": "drill_sparring_dummy", "kind": "pendulum", "axis": [0, 1, 0], "pivot": [-2.16, 1.12, -0.64], "amplitudeRad": 0.45, "speedRadPerSec": 2.4}, {"id": "drill_ridge_banner_vane", "node": "drill_ridge_banner_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 8.88, -0.24], "speedRadPerSec": 0.42}], furnishingMeta: {"category": "guild_mercenary_drill_hall", "stories": 2, "floors": 2, "storageProfile": {"kind": "mercenary_armory_racks", "slots": 24}, "interactionSockets": [{"id": "sock_south_drill_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 3.2}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.56}}, "facingDeg": 180}, {"id": "sock_sparring_target", "kind": "control", "position": {"x": -1.68, "y": 0.16, "z": -0.64}, "approachLocal": {"position": {"x": -0.88, "y": 0.16, "z": -0.64}}, "contactLocal": {"position": {"x": -1.68, "y": 0.16, "z": -0.64}}, "exitLocal": {"position": {"x": -0.72, "y": 0.16, "z": -0.32}}, "facingDeg": 270}, {"id": "sock_instructor_station", "kind": "station", "position": {"x": -0.88, "y": 3.28, "z": 0.32}, "approachLocal": {"position": {"x": -0.88, "y": 3.28, "z": 1.12}}, "contactLocal": {"position": {"x": -0.88, "y": 3.28, "z": 0.32}}, "exitLocal": {"position": {"x": -0.88, "y": 3.28, "z": 1.28}}, "facingDeg": 0}, {"id": "sock_ground_weapon_racks", "kind": "storage", "position": {"x": -3.44, "y": 0.16, "z": 1.6}, "approachLocal": {"position": {"x": -2.64, "y": 0.16, "z": 1.6}}, "contactLocal": {"position": {"x": -3.44, "y": 0.16, "z": 1.6}}, "exitLocal": {"position": {"x": -2.48, "y": 0.16, "z": 1.6}}, "facingDeg": 270}, {"id": "sock_upper_armory_chests", "kind": "storage", "position": {"x": -3.44, "y": 3.28, "z": 0}, "approachLocal": {"position": {"x": -2.64, "y": 3.28, "z": 0}}, "contactLocal": {"position": {"x": -3.44, "y": 3.28, "z": 0}}, "exitLocal": {"position": {"x": -2.48, "y": 3.28, "z": 0.32}}, "facingDeg": 270}]} }),
  c6_guild_ranger_timber_watchpost: Object.freeze({ mod: _p3s2Mod11, vs: 0.1, span: Object.freeze([132, 120, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -5.45, y: 0.0, z: -5.45 }), max: Object.freeze({ x: 5.45, y: 11.5, z: 5.45 }) }), kineticParts: [{"node": "ranger_signal_vane", "kind": "ranger_signal_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 10.9, 0], "amplitude": 0.78, "periodSec": 7.4, "phase": 0.3}, {"node": "watchpost_lantern_crane", "kind": "watchpost_lantern_crane", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 3.2, 5], "amplitude": 0.16, "periodSec": 4.3, "phase": 1}], furnishingMeta: {"buildingRole": "ranger_watchpost", "storageProfile": {"kind": "ranger_watchpost_locker", "slots": 20}, "interactionSockets": [{"id": "socket_watchpost_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.4}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.4}}}, {"id": "socket_fletching_workbench", "role": "station", "approachLocal": {"position": {"x": -1.4, "y": 0, "z": -1.6}}, "contactLocal": {"position": {"x": -1.4, "y": 0, "z": -2.4}}, "exitLocal": {"position": {"x": -1.4, "y": 0, "z": -1.2}}}, {"id": "socket_ranger_supply_chest", "role": "storage", "approachLocal": {"position": {"x": 0.8, "y": 0, "z": -2.2}}, "contactLocal": {"position": {"x": 0.8, "y": 0, "z": -3}}, "exitLocal": {"position": {"x": 0.8, "y": 0, "z": -1.8}}}, {"id": "socket_scouting_map_table", "role": "counter", "approachLocal": {"position": {"x": -0.4, "y": 3.4, "z": 0.6}}, "contactLocal": {"position": {"x": -0.4, "y": 3.4, "z": -0.2}}, "exitLocal": {"position": {"x": -0.4, "y": 3.4, "z": 1}}}, {"id": "socket_ranger_signal_vane", "role": "control", "part": "ranger_signal_vane", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 1.2}}, "contactLocal": {"position": {"x": 0, "y": 3.4, "z": 0.6}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 1.6}}}, {"id": "socket_watchpost_lantern_crane", "role": "control", "part": "watchpost_lantern_crane", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 5}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.8}}}]} }),
  c6_guild_tannery_drying_shed: Object.freeze({ mod: _p3s2Mod12, vs: 0.08, span: Object.freeze([160, 148, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -4.08 }), max: Object.freeze({ x: 5.6, y: 10.48, z: 4.08 }) }), kineticParts: [{"node": "tannery_guild_hide_sign", "mode": "hinge", "axis": [0, 0, 1], "pivot": [0.8, 2.48, 3.6], "amplitude": 0.16, "speed": 1.5}], furnishingMeta: {"interactionSockets": [{"id": "tannery_south_arch_door_socket", "approachLocal": {"position": {"x": -0.8, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": -0.8, "y": 0.16, "z": 3.2}}, "exitLocal": {"position": {"x": -0.8, "y": 0.16, "z": 2.24}}}, {"id": "tannery_signboard_hinge_socket", "part": "tannery_guild_hide_sign", "approachLocal": {"position": {"x": 0.8, "y": 0.16, "z": 4}}, "contactLocal": {"position": {"x": 0.8, "y": 2.16, "z": 3.6}}, "exitLocal": {"position": {"x": 0.8, "y": 0.16, "z": 4.16}}}, {"id": "fleshing_scraping_bench_socket", "approachLocal": {"position": {"x": 0.4, "y": 0.16, "z": 0.48}}, "contactLocal": {"position": {"x": 0.4, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": 0.4, "y": 0.16, "z": 0.64}}}, {"id": "lime_tanning_vat_water_socket", "approachLocal": {"position": {"x": 3.68, "y": 0.16, "z": -1.76}}, "contactLocal": {"position": {"x": 4.08, "y": 0.76, "z": -1.76}}, "exitLocal": {"position": {"x": 3.6, "y": 0.16, "z": -1.76}}}, {"id": "workshop_charcoal_brazier_socket", "approachLocal": {"position": {"x": 1.44, "y": 0.16, "z": 1.92}}, "contactLocal": {"position": {"x": 1.92, "y": 0.56, "z": 1.92}}, "exitLocal": {"position": {"x": 1.28, "y": 0.16, "z": 1.92}}}]} }),
  c6_guild_alchemist_retort_workshop: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([144, 132, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.45, y: 0.0, z: -4.85 }), max: Object.freeze({ x: 6.45, y: 11.2, z: 4.85 }) }) }),
  c6_guild_beast_tamer_paddock: Object.freeze({ mod: _p45Mod1, vs: 0.1, span: Object.freeze([160, 120, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -6.65, y: 0.0, z: -5.95 }), max: Object.freeze({ x: 6.65, y: 9.4, z: 5.95 }) }) }),
  c6_guild_blacksmith_forge_yard: Object.freeze({ mod: _p45Mod2, vs: 0.08, span: Object.freeze([148, 140, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -5.28 }), max: Object.freeze({ x: 5.6, y: 10.64, z: 5.28 }) }) }),
  c6_guild_frontier_camp_cabin: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([136, 124, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -4.68, y: 0.0, z: -5.32 }), max: Object.freeze({ x: 4.68, y: 9.28, z: 5.32 }) }) }),
  c6_guild_homestead_timber_granary: Object.freeze({ mod: _p45Mod4, vs: 0.1, span: Object.freeze([128, 124, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0, y: 0.0, z: -5.6 }), max: Object.freeze({ x: 6.0, y: 11.9, z: 5.6 }) }) }),
  c6_guild_stabled_waystation_inn: Object.freeze({ mod: _p45Mod5, vs: 0.1, span: Object.freeze([160, 120, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -7.1, y: 0.0, z: -4.85 }), max: Object.freeze({ x: 7.1, y: 10.5, z: 4.85 }) }) }),
  c6_guild_stonemason_ashlar_yard: Object.freeze({ mod: _p45Mod6, vs: 0.08, span: Object.freeze([156, 124, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.92, y: 0.0, z: -5.6 }), max: Object.freeze({ x: 5.92, y: 9.36, z: 5.6 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
