/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/index.js
 * Wave 8 Track C Round C9 Subagent 3/10 Asset Pack: `pack_c9_hub_social_exhibits_and_life`
 * 32 fine micro-voxel (0.014m-0.020m V3 Mastercraft) hub & estate social exhibits, guild interaction
 * boards, and open-air plaza/harbor life furnishings (`domain: 'furnishings'`, `category: 'furnishing'`,
 * `baseClass: 'PlaceableInteriorFurnishingBase'`, ID prefix `c9_exh_`).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  HUB_SOCIAL_EXHIBIT_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_HUB_EXHIBIT_MATERIAL_KEYS,
} from './hubExhibitsSpecs.js';
import {
  buildHubExhibitSnapshot,
  buildHubExhibitVisual,
  inspectExhibitColorAndReliefMetrics,
} from './hubExhibitsVoxelBuilder.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import {
  PART1_HUB_EXHIBIT_IDS,
  upgradeHubExhibitsPart1Entry,
} from './mastercraftPart1.js';
import {
  PART2_HUB_EXHIBIT_IDS,
  upgradeHubExhibitsPart2Entry,
} from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_charcoal_chestnut_cart.js';
import * as _p3Mod1 from './p3a_parasol_cafe_table_set.js';
import * as _p45Mod0 from './p5f_artisan_crest_casket.js';
import * as _p45Mod1 from './p5f_attire_turntable_dais.js';
import * as _p45Mod2 from './p5f_auction_gavel_rostrum.js';
import * as _p45Mod3 from './p5f_bard_tip_coffer_stand.js';
import * as _p45Mod4 from './p5f_behemoth_skull_plinth.js';
import * as _p45Mod5 from './p5f_caravan_sample_wagon.js';
import * as _p45Mod6 from './p5f_carrier_dove_post_pillar.js';
import * as _p45Mod7 from './p5f_castiron_promenade_lamp.js';
import * as _p45Mod8 from './p5f_deed_registry_desk.js';
import * as _p45Mod9 from './p5f_four_realms_rate_board.js';
import * as _p45Mod10 from './p5f_grand_guild_bounty_board.js';
import * as _p45Mod11 from './p5f_miniature_estate_table.js';
import * as _p45Mod12 from './p5f_party_recruit_board.js';
import * as _p45Mod13 from './p5f_provenance_weapon_vitrine.js';
import * as _p45Mod14 from './p5f_tavern_tankard_signrack.js';
import * as _p45Mod15 from './p5f_twin_pillar_lantern_arch.js';
import * as _p45Mod16 from './p5f_wrought_seaview_bench.js';
import * as _p45Mod17 from './p5f_wrought_shop_signpost.js';
import * as _p6aMod0 from './p6a_c9_exh_brass_harbor_spyglass.js';
import * as _p6bMod0 from './p6b_c9_exh_deepwell_record_stele.js';
import * as _p6bMod1 from './p6b_c9_exh_quay_bronze_bollard.js';
import * as _p6bMod2 from './p6b_c9_exh_rare_companion_paddock.js';
import * as _w8aMod0 from './standalone/w8_atomic_c9_exh_stepped_bloom_planter.js';
import * as _w8aMod1 from './standalone/w8_atomic_c9_exh_vine_trellis_photo_arch.js';

const PACK_ID = 'pack_c9_hub_social_exhibits_and_life';
const EXPECTED_DECLARED_DRAW_CALLS = 2;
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

function getMeasuredExhibitMetrics(spec) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeM);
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
  if (measured.declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
    );
  }
  return measured;
}

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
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
        x: round4(minX),
        y: round4(minY),
        z: round4(minZ),
      }),
      max: Object.freeze({
        x: round4(maxX),
        y: round4(maxY),
        z: round4(maxZ),
      }),
    }),
  });
}

function buildExhibitSockets(spec, layout) {
  const frontZ = round4(layout.bounds.max.z + 0.42);
  const rearZ = round4(layout.bounds.min.z - 0.42);
  const isSeated =
    spec.functionalSlotType === 'dining_table' || spec.functionalSlotType === 'bed_rest';

  const list = [
    Object.freeze({
      id: `sock_${spec.id}_primary`,
      socketRole: `${spec.functionalSlotType}_primary`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_primary_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.32) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_primary_contact`,
        { x: 0, y: isSeated ? 0.45 : 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_primary_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.42) },
        Math.PI
      ),
      actorAnchor: isSeated ? 'pelvis' : 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.35,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  if (spec.functionalSlotType === 'counter' || spec.functionalSlotType === 'dining_table') {
    list.push(
      Object.freeze({
        id: `sock_${spec.id}_secondary`,
        socketRole: `${spec.functionalSlotType}_secondary`,
        entityId: spec.id,
        floorId: 0,
        actionId: `${spec.actionId}_host`,
        approachLocal: makeSocketTransform(
          `sock_${spec.id}_secondary_approach`,
          { x: 0, y: 0, z: round4(rearZ - 0.3) },
          0
        ),
        contactLocal: makeSocketTransform(
          `sock_${spec.id}_secondary_contact`,
          { x: 0, y: isSeated ? 0.45 : 0, z: rearZ },
          0
        ),
        exitLocal: makeSocketTransform(
          `sock_${spec.id}_secondary_exit`,
          { x: 0, y: 0, z: round4(rearZ - 0.4) },
          0
        ),
        actorAnchor: isSeated ? 'pelvis' : 'feet',
        approachRadius: 0.68,
        facingTolerance: 0.35,
        alignDuration: 0.22,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  return Object.freeze(list);
}

function createHubExhibitEntry(spec) {
  const measured = getMeasuredExhibitMetrics(spec);
  const layout = Object.freeze({
    bounds: measured.bounds,
    heightM: measured.bounds.max.y,
  });
  const entryCategory = spec.category || 'furnishing';
  const cap = ASSET_BUDGETS[entryCategory] || ASSET_BUDGETS.furnishing;
  const i18nKey = `pack.c9.furnishings.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.furnishings.${spec.id}.lore`;

  const colliders = Object.freeze([
    makeAabbCollider(
      `col_${spec.id}_body`,
      spec.id,
      0,
      spec.functionalSlotType,
      layout.bounds.min.x,
      layout.bounds.min.y,
      layout.bounds.min.z,
      layout.bounds.max.x,
      layout.bounds.max.y,
      layout.bounds.max.z
    ),
  ]);

  const interactionSockets = buildExhibitSockets(spec, layout);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_HUB_EXHIBIT_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: entryCategory,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...SHARED_HUB_EXHIBIT_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeM,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const requiresFrontAccessClearance = spec.functionalSlotType !== 'decor';

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: layout.heightM,
    requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: spec.contributionSpec,
    iconRecipe,
    zeroFloatingVoxelsVerified: true,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.discovery.rarityTier,
    provenanceEligible: spec.discovery.provenanceEligible,
    rewardCategory: 'life_masterwork',
    familyId: spec.discovery.familyId,
    variantId: spec.discovery.variantId,
    appearanceSignature: spec.discovery.appearanceSignature,
    biomeTags: Object.freeze([...spec.discovery.biomeTags]),
    cultureTags: Object.freeze([...spec.discovery.cultureTags]),
    hubAnchorTag: spec.discovery.hubAnchorTag,
    interactionPurpose: spec.discovery.interactionPurpose,
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const voxelPalette = Object.freeze({
    primaryHex: spec.palette.woodMain,
    secondaryHex: spec.palette.stoneMain,
    accentHex: spec.palette.brass,
    emissiveHex: spec.palette.glowAccent,
  });

  const buildVoxelMeshFn = (_materials = null, _voxelSize = spec.voxelSizeM, variantSeed = 0) =>
    buildHubExhibitSnapshot(spec, { variantSeed });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: entryCategory,
    domain: 'furnishings',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    furnishingMeta,
    discoveryMeta,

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
        heightM: layout.heightM,
        voxelSize: spec.voxelSizeM,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance,
        contributionSpec: spec.contributionSpec,
        voxelPalette,
        buildVoxelMeshFn,
      });
    },

    buildVisual(ctx = {}) {
      return buildHubExhibitVisual(spec, ctx);
    },
  });
}

export const HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES = Object.freeze(
  HUB_SOCIAL_EXHIBIT_SPECS.map((spec) =>
    upgradeHubExhibitsPart2Entry(
      upgradeHubExhibitsPart1Entry(createHubExhibitEntry(spec))
    )
  )
);

if (DESCRIPTOR_METRICS_BY_ID.size !== HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES.length) {
  const knownIds = new Set(HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'furnishings',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['PlaceableInteriorFurnishingBase']),
  lazyLoadable: true,
  entries: HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES.map((entry) => entry.createInstance())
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
      entries: HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES,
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
        '[pack_c9_hub_social_exhibits_and_life] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES) {
      registry.registerPlaceableInteriorFurnishing(entry.createInstance());
      count += 1;
    }
    return count;
  },
});

export {
  HUB_SOCIAL_EXHIBIT_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  PART1_HUB_EXHIBIT_IDS,
  PART2_HUB_EXHIBIT_IDS,
  SHARED_HUB_EXHIBIT_MATERIAL_KEYS,
  inspectExhibitColorAndReliefMetrics,
  upgradeHubExhibitsPart1Entry,
  upgradeHubExhibitsPart2Entry,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c9_exh_charcoal_chestnut_cart: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([128, 148, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.16, y: 0.0, z: -0.65 }), max: Object.freeze({ x: 1.16, y: 2.86, z: 0.65 }) }), kineticParts: [], furnishingMeta: {"interactionSockets": [{"id": "front_chestnut_counter", "actionId": "trade", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0.28, "y": 0, "z": 1.05}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0.28, "y": 0, "z": 0.72}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0.28, "y": 0, "z": 1.12}, "yaw": 3.141592653589793}}]} }),
  c9_exh_parasol_cafe_table_set: Object.freeze({ mod: _p3Mod1, vs: 0.018, span: Object.freeze([112, 128, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.873, y: 0.0, z: -0.729 }), max: Object.freeze({ x: 0.873, y: 2.286, z: 0.729 }) }), kineticParts: [], furnishingMeta: {"id": "c9_exh_parasol_cafe_table_set", "functionalSlotType": "dining_table", "surfaceTopY": 0.774, "seatY": 0.45, "supportRects": [{"x": -0.216, "z": 0, "hx": 0.14, "hz": 0.18}, {"x": 0.216, "z": 0, "hx": 0.14, "hz": 0.18}, {"x": 0, "z": 0.216, "hx": 0.16, "hz": 0.11}, {"x": 0, "z": -0.216, "hx": 0.16, "hz": 0.11}], "interactionSockets": [{"id": "sock_c9_exh_parasol_cafe_table_set_seat_left", "socketRole": "dining_seat_left", "entityId": "c9_exh_parasol_cafe_table_set", "floorId": 0, "actionId": "sit_at_plaza_tea_table", "approachLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_left_approach", "parentBoneId": "root", "position": {"x": -0.684, "y": 0, "z": 0.396}, "rotation": {"x": 0, "y": 0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -0.684, 0, 0.396, 1]}, "contactLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_left_contact", "parentBoneId": "root", "position": {"x": -0.684, "y": 0.45, "z": 0}, "rotation": {"x": 0, "y": 0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -0.684, 0.45, 0, 1]}, "exitLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_left_exit", "parentBoneId": "root", "position": {"x": -0.684, "y": 0, "z": 0.468}, "rotation": {"x": 0, "y": 0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -0.684, 0, 0.468, 1]}, "actorAnchor": "pelvis", "approachRadius": 0.66, "facingTolerance": 0.35, "alignDuration": 0.22, "occupancy": "free", "occupantId": null, "revision": 1}, {"id": "sock_c9_exh_parasol_cafe_table_set_seat_right", "socketRole": "dining_seat_right", "entityId": "c9_exh_parasol_cafe_table_set", "floorId": 0, "actionId": "sit_at_plaza_tea_table", "approachLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_right_approach", "parentBoneId": "root", "position": {"x": 0.684, "y": 0, "z": 0.396}, "rotation": {"x": 0, "y": -0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0.684, 0, 0.396, 1]}, "contactLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_right_contact", "parentBoneId": "root", "position": {"x": 0.684, "y": 0.45, "z": 0}, "rotation": {"x": 0, "y": -0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0.684, 0.45, 0, 1]}, "exitLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_right_exit", "parentBoneId": "root", "position": {"x": 0.684, "y": 0, "z": 0.468}, "rotation": {"x": 0, "y": -0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0.684, 0, 0.468, 1]}, "actorAnchor": "pelvis", "approachRadius": 0.66, "facingTolerance": 0.35, "alignDuration": 0.22, "occupancy": "free", "occupantId": null, "revision": 1}, {"id": "sock_c9_exh_parasol_cafe_table_set_serve_front", "socketRole": "dining_table_service", "entityId": "c9_exh_parasol_cafe_table_set", "floorId": 0, "actionId": "serve_plaza_tea_table", "approachLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_serve_front_approach", "parentBoneId": "root", "position": {"x": 0, "y": 0, "z": 1.068}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 1.068, 1]}, "contactLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_serve_front_contact", "parentBoneId": "root", "position": {"x": 0, "y": 0, "z": 0.748}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0.748, 1]}, "exitLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_serve_front_exit", "parentBoneId": "root", "position": {"x": 0, "y": 0, "z": 1.168}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 1.168, 1]}, "actorAnchor": "feet", "approachRadius": 0.66, "facingTolerance": 0.35, "alignDuration": 0.22, "occupancy": "free", "occupantId": null, "revision": 1}]} }),
  c9_exh_artisan_crest_casket: Object.freeze({ mod: _p45Mod0, vs: 0.015, span: Object.freeze([88, 96, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.57, y: 0.0, z: -0.39 }), max: Object.freeze({ x: 0.57, y: 1.305, z: 0.39 }) }) }),
  c9_exh_attire_turntable_dais: Object.freeze({ mod: _p45Mod1, vs: 0.025, span: Object.freeze([88, 96, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -0.95, y: 0.0, z: -0.95 }), max: Object.freeze({ x: 0.95, y: 2.275, z: 0.95 }) }) }),
  c9_exh_auction_gavel_rostrum: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([84, 88, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0.0, z: -0.47 }), max: Object.freeze({ x: 0.69, y: 1.52, z: 0.47 }) }) }),
  c9_exh_bard_tip_coffer_stand: Object.freeze({ mod: _p45Mod3, vs: 0.015, span: Object.freeze([92, 104, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0.0, z: -0.33 }), max: Object.freeze({ x: 0.6, y: 1.485, z: 0.33 }) }) }),
  c9_exh_behemoth_skull_plinth: Object.freeze({ mod: _p45Mod4, vs: 0.025, span: Object.freeze([88, 92, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.95, y: 0.0, z: -0.9 }), max: Object.freeze({ x: 0.95, y: 0.9, z: 0.9 }) }) }),
  c9_exh_caravan_sample_wagon: Object.freeze({ mod: _p45Mod5, vs: 0.02, span: Object.freeze([104, 112, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9, y: 0.0, z: -1.16 }), max: Object.freeze({ x: 0.9, y: 2.18, z: 1.16 }) }) }),
  c9_exh_carrier_dove_post_pillar: Object.freeze({ mod: _p45Mod6, vs: 0.02, span: Object.freeze([68, 114, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0.0, z: -0.31 }), max: Object.freeze({ x: 0.45, y: 2.26, z: 0.31 }) }) }),
  c9_exh_castiron_promenade_lamp: Object.freeze({ mod: _p45Mod7, vs: 0.022, span: Object.freeze([81, 148, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.693, y: 0.0, z: -0.385 }), max: Object.freeze({ x: 0.693, y: 2.992, z: 0.385 }) }) }),
  c9_exh_deed_registry_desk: Object.freeze({ mod: _p45Mod8, vs: 0.02, span: Object.freeze([112, 96, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 1.04, y: 1.86, z: 0.4 }) }) }),
  c9_exh_four_realms_rate_board: Object.freeze({ mod: _p45Mod9, vs: 0.02, span: Object.freeze([104, 118, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.95, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.95, y: 2.34, z: 0.24 }) }) }),
  c9_exh_grand_guild_bounty_board: Object.freeze({ mod: _p45Mod10, vs: 0.025, span: Object.freeze([104, 104, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -1.15, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 1.15, y: 2.6, z: 0.4 }) }) }),
  c9_exh_miniature_estate_table: Object.freeze({ mod: _p45Mod11, vs: 0.018, span: Object.freeze([122, 84, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.99, y: 0.0, z: -0.648 }), max: Object.freeze({ x: 0.99, y: 1.422, z: 0.648 }) }) }),
  c9_exh_party_recruit_board: Object.freeze({ mod: _p45Mod12, vs: 0.017, span: Object.freeze([121, 128, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9265, y: 0.0, z: -0.4165 }), max: Object.freeze({ x: 0.9265, y: 2.125, z: 0.4165 }) }) }),
  c9_exh_provenance_weapon_vitrine: Object.freeze({ mod: _p45Mod13, vs: 0.02, span: Object.freeze([88, 118, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8, y: 0.0, z: -0.35 }), max: Object.freeze({ x: 0.8, y: 2.34, z: 0.35 }) }) }),
  c9_exh_tavern_tankard_signrack: Object.freeze({ mod: _p45Mod14, vs: 0.022, span: Object.freeze([86, 122, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.814, y: 0.0, z: -0.418 }), max: Object.freeze({ x: 0.814, y: 2.662, z: 0.418 }) }) }),
  c9_exh_twin_pillar_lantern_arch: Object.freeze({ mod: _p45Mod15, vs: 0.03, span: Object.freeze([114, 122, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -1.605, y: 0.0, z: -0.345 }), max: Object.freeze({ x: 1.605, y: 3.66, z: 0.345 }) }) }),
  c9_exh_wrought_seaview_bench: Object.freeze({ mod: _p45Mod16, vs: 0.016, span: Object.freeze([124, 104, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.896, y: 0.0, z: -0.336 }), max: Object.freeze({ x: 0.896, y: 1.632, z: 0.336 }) }) }),
  c9_exh_wrought_shop_signpost: Object.freeze({ mod: _p45Mod17, vs: 0.02, span: Object.freeze([81, 136, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.65, y: 0.0, z: -0.29 }), max: Object.freeze({ x: 0.65, y: 2.66, z: 0.29 }) }) }),
  c9_exh_brass_harbor_spyglass: Object.freeze({ mod: _p6aMod0, vs: 0.018, span: Object.freeze([76, 112, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -0.513, y: 0, z: -0.585 }), max: Object.freeze({ x: 0.513, y: 1.89, z: 0.585 }) }) }),
  c9_exh_deepwell_record_stele: Object.freeze({ mod: _p6bMod0, vs: 0.018, span: Object.freeze([88, 130, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.729, y: 0, z: -0.477 }), max: Object.freeze({ x: 0.729, y: 2.304, z: 0.477 }) }) }),
  c9_exh_quay_bronze_bollard: Object.freeze({ mod: _p6bMod1, vs: 0.015, span: Object.freeze([96, 68, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -0.66, y: 0, z: -0.4875 }), max: Object.freeze({ x: 0.66, y: 0.96, z: 0.4875 }) }) }),
  c9_exh_rare_companion_paddock: Object.freeze({ mod: _p6bMod2, vs: 0.02, span: Object.freeze([138, 72, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -1.3, y: 0, z: -1.07 }), max: Object.freeze({ x: 1.3, y: 1.36, z: 1.07 }) }) }),
  c9_exh_stepped_bloom_planter: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([107, 91, 107]), bounds: Object.freeze({ min: Object.freeze({ x: -1.07, y: 0, z: -1.07 }), max: Object.freeze({ x: 1.07, y: 1.82, z: 1.07 }) }), interactionSockets: _w8aMod0.interactionSockets }),
  c9_exh_vine_trellis_photo_arch: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([112, 148, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -1.12, y: 0, z: -0.33 }), max: Object.freeze({ x: 1.12, y: 2.96, z: 0.33 }) }), interactionSockets: _w8aMod1.interactionSockets }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
