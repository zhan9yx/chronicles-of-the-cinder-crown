/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/index.js
 * Wave 8 Track C Round C11 Subagent 3 Asset Pack:
 * `pack_c11_artisan_workshops_and_machines` (`domain: 'premises'`, 32 entries, ID prefix `c11_mch_`).
 *
 * Polymorphic composition:
 * - 24 `furnishing` entries (`PlaceableInteriorFurnishingBase`) with full `furnishingMeta` & `interactionSockets`
 * - 2 enterable `building` workshops (`LeasablePremisesArchetypeBase`: `c11_mch_twin_granite_stone_mill`,
 *   `c11_mch_fruitwood_cured_smokehouse`) with -2.25m foundation skirt, 2.0m (>= 1.8m) unobstructed doorway,
 *   >= 10 4-sided facade relief layers, `buildingMeta`, and `interactionSockets`
 * - 6 `prop` precision guild/workshop apparatuses (`IsekaiRelicAndGuildArtifactBase`) with `interactionSockets`
 * - All 32 entries carry complete `discoveryMeta` (`provenanceEligible: true`, `rewardCategory: 'life_masterwork'`).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  WORKSHOP_CATALOG_SPECS,
} from './workshopCatalogSpecs.js';
import { WORKSHOP_RECIPE_MAP } from './workshopSculptRecipes.js';
import { upgradeArtisanWorkshopPart1Entry } from './mastercraftPart1.js';
import { upgradeArtisanWorkshopPart2Entry } from './mastercraftPart2.js';
import {
  MCH_BLD_VOXEL_M,
  MCH_FURN_VOXEL_M,
  MCH_PROP_VOXEL_M,
  SHARED_WORKSHOP_MATERIAL_KEY,
  WORKSHOP_PALETTE,
  WORKSHOP_BUILDING_MATERIAL_KEYS,
  WORKSHOP_SHARED_MATERIAL_KEYS,
  buildSingleBatchGreedyWorkshopGeometry,
  buildWorkshopVisualHandle,
  inspectWorkshopFacadeRelief,
} from './workshopVoxelMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c11_mch_hand_crank_butter_churn.js';
import * as _p2Mod1 from './at4_p2_c11_mch_tailor_steam_press_board.js';
import * as _p3Mod0 from './p3a_malt_roast_stir_kiln.js';
import * as _p3Mod1 from './p3a_quench_fume_hood_trough.js';
import * as _p3Mod2 from './p3a_redbrick_glass_kiln.js';
import * as _p3Mod3 from './p3a_twin_gear_bellows_forge.js';
import * as _p3Mod4 from './p3a_water_drop_forge_hammer.js';
import * as _p3s2Mod0 from './p3b_c11_mch_fruitwood_cured_smokehouse.js';
import * as _p3s2Mod1 from './p3b_c11_mch_twin_granite_stone_mill.js';
import * as _p45Mod0 from './p5p_alchemy_copper_still_tower.js';
import * as _p45Mod1 from './p5f_cane_iron_roller_crusher.js';
import * as _p45Mod2 from './p5p_clockwork_chime_calibrator.js';
import * as _p45Mod3 from './p5f_copper_wire_drawbench.js';
import * as _p45Mod4 from './p5p_honey_spin_extractor_vat.js';
import * as _p45Mod5 from './p5p_icehouse_pulley_hoist.js';
import * as _p45Mod6 from './p5f_leadscrew_precision_lathe.js';
import * as _p45Mod7 from './p5f_leather_tanning_tumbler.js';
import * as _p45Mod8 from './p5f_luthier_steam_rib_bender.js';
import * as _p45Mod9 from './p5f_movable_lead_type_press.js';
import * as _p45Mod10 from './p5f_oak_screw_wine_press.js';
import * as _p45Mod11 from './p5f_olive_stone_edge_press.js';
import * as _p45Mod12 from './p5f_pottery_kick_throw_wheel.js';
import * as _p45Mod13 from './p5f_sheet_metal_flattener.js';
import * as _p45Mod14 from './p5f_spice_wind_winnow_sifter.js';
import * as _p6aMod0 from './p6a_c11_mch_mint_screw_coining_press.js';
import * as _p6aMod1 from './p6a_c11_mch_veinsilver_assay_crucible.js';

const PACK_ID = 'pack_c11_artisan_workshops_and_machines';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_BOUNDS_EPSILON = 1e-6;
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

function getMeasuredWorkshopMetrics(spec, expectedVoxelSize, expectedDrawCalls) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  if (Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_VOXEL_EPSILON) {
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
  if (measured.declaredDrawCalls !== expectedDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${expectedDrawCalls}`
    );
  }
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (
      Math.abs(measured.bounds.min[axis] - spec.bounds.min[axis]) > DESCRIPTOR_METRICS_BOUNDS_EPSILON ||
      Math.abs(measured.bounds.max[axis] - spec.bounds.max[axis]) > DESCRIPTOR_METRICS_BOUNDS_EPSILON
    ) {
      throw new Error(
        `descriptorMetrics.json bounds mismatch for "${spec.id}" on axis "${axis}"`
      );
    }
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

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.id,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze(['urban_workshop', 'artisan_quarter']),
    climateTags: Object.freeze(['temperate_guildhall', 'indoor_ventilated']),
    cultureTags: spec.cultureTags,
    sourceEventTags: Object.freeze(['artisan_commission', 'workshop_installation']),
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function buildIconRecipe(spec) {
  return Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: spec.category === 'building' ? 32 : 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_WORKSHOP_MATERIAL_KEY]),
    secondaryMaterialIds: Object.freeze([SHARED_WORKSHOP_MATERIAL_KEY]),
    fixedMaterialIds: Object.freeze([SHARED_WORKSHOP_MATERIAL_KEY]),
  });
}

function buildMachineInteractionSockets(spec, rolePrefix) {
  const frontZ = round4(spec.bounds.max.z + 0.44);
  const rearZ = round4(spec.bounds.min.z - 0.44);

  const sockets = [
    Object.freeze({
      id: `sock_${spec.id}_operator`,
      socketRole: `${rolePrefix}_operator`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_operator_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.32) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_operator_contact`,
        { x: 0, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_operator_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.42) },
        Math.PI
      ),
      actorAnchor: 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.38,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `sock_${spec.id}_assistant`,
      socketRole: `${rolePrefix}_assistant`,
      entityId: spec.id,
      floorId: 0,
      actionId: `${spec.actionId}_inspect`,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_assistant_approach`,
        { x: 0, y: 0, z: round4(rearZ - 0.3) },
        0
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_assistant_contact`,
        { x: 0, y: 0, z: rearZ },
        0
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_assistant_exit`,
        { x: 0, y: 0, z: round4(rearZ - 0.4) },
        0
      ),
      actorAnchor: 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.38,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  return Object.freeze(sockets);
}

function createFurnishingMachineEntry(spec) {
  const recipeFn = WORKSHOP_RECIPE_MAP[spec.id];
  const expectedDrawCalls = spec.declaredDrawCalls ?? 2;
  const measured = getMeasuredWorkshopMetrics(spec, MCH_FURN_VOXEL_M, expectedDrawCalls);
  const cap = ASSET_BUDGETS.furnishing;
  const i18nKey = `pack.c11.premises.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.premises.${spec.id}.lore`;
  const iconRecipe = buildIconRecipe(spec);
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const colliders = Object.freeze([
    makeAabbCollider(
      `col_${spec.id}_body`,
      spec.id,
      0,
      spec.functionalSlotType,
      spec.bounds.min.x,
      spec.bounds.min.y,
      spec.bounds.min.z,
      spec.bounds.max.x,
      spec.bounds.max.y,
      spec.bounds.max.z
    ),
  ]);

  const interactionSockets = buildMachineInteractionSockets(spec, spec.functionalSlotType);

  const contributionSpec = Object.freeze({
    comfortScoreDelta: spec.functionalSlotType === 'cooking_hearth' ? 5 : 4,
    displaySlotCapacity: spec.functionalSlotType === 'counter' ? 3 : 1,
    storageSlotCapacity: 4,
    customerSeatCapacity: 0,
    lightRadiusM: spec.functionalSlotType === 'cooking_hearth' ? 5.5 : 0,
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? 2,
    sharedMaterialKeys: WORKSHOP_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: MCH_FURN_VOXEL_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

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
    zeroFloatingVoxelsVerified: true,
  });

  const voxelPalette = Object.freeze({
    primaryHex: WORKSHOP_PALETTE.oakBeam,
    secondaryHex: WORKSHOP_PALETTE.ironCast,
    accentHex: WORKSHOP_PALETTE.brassGear,
    emissiveHex: WORKSHOP_PALETTE.furnaceOrange,
  });

  const buildVoxelMeshFn = (_materials = null, _voxelSize = MCH_FURN_VOXEL_M, variantSeed = 0) => {
    const collector = recipeFn({ variantSeed });
    return buildSingleBatchGreedyWorkshopGeometry(collector, {
      voxelSizeMeters: MCH_FURN_VOXEL_M,
      originY: 0,
      variantSeed,
    });
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: 'furnishing',
    domain: 'premises',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: measured.bounds,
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
        heightM: spec.heightM,
        voxelSize: MCH_FURN_VOXEL_M,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec,
        voxelPalette,
        buildVoxelMeshFn,
      });
    },

    buildVisual(ctx = {}) {
      return buildWorkshopVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

function createPropApparatusEntry(spec) {
  const recipeFn = WORKSHOP_RECIPE_MAP[spec.id];
  const expectedDrawCalls = spec.declaredDrawCalls ?? 2;
  const measured = getMeasuredWorkshopMetrics(spec, MCH_PROP_VOXEL_M, expectedDrawCalls);
  const cap = ASSET_BUDGETS.prop;
  const i18nKey = `pack.c11.premises.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.premises.${spec.id}.lore`;
  const iconRecipe = buildIconRecipe(spec);
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const colliders = Object.freeze([
    makeAabbCollider(
      `col_${spec.id}_body`,
      spec.id,
      0,
      'workshop_apparatus',
      spec.bounds.min.x,
      spec.bounds.min.y,
      spec.bounds.min.z,
      spec.bounds.max.x,
      spec.bounds.max.y,
      spec.bounds.max.z
    ),
  ]);

  const interactionSockets = buildMachineInteractionSockets(spec, 'guild_apparatus');

  const budget = Object.freeze({
    category: 'prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? 2,
    sharedMaterialKeys: WORKSHOP_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: MCH_PROP_VOXEL_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: 'prop',
    domain: 'premises',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: measured.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    discoveryMeta,

    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: spec.appraisalDifficultyDc,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: '裹着防潮油布与工坊火漆铅封的精密匠造器械，需工匠行会师父启封校调。',
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: 38 },
          suspiciousAuraHintZh: '铜轮与轴承缝隙透出淡淡机油与锻铁余温',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'ancient_golden_kingdom',
          trueRarity: spec.rarityTier >= 3 ? 'rare' : 'uncommon',
          trueStats: { craftPrecisionBonus: spec.rarityTier * 2, durabilityRating: 120 },
          passivePowers: ['guild_masterwork_precision'],
          otherworldInscriptionZh: '铜砧工匠行会检验合格钢印',
        },
      });
    },

    buildVisual(ctx = {}) {
      return buildWorkshopVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

function createWorkshopBuildingEntry(spec, buildingIndex) {
  const recipeFn = WORKSHOP_RECIPE_MAP[spec.id];
  const expectedDrawCalls = spec.declaredDrawCalls ?? 3;
  const measured = getMeasuredWorkshopMetrics(spec, MCH_BLD_VOXEL_M, expectedDrawCalls);
  const cap = ASSET_BUDGETS.building;
  const i18nKey = `pack.c11.premises.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.premises.${spec.id}.lore`;
  const iconRecipe = buildIconRecipe(spec);
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  // Sculpted masonry shell occupies x in [-3.0, 3.0], z in [-3.0, 3.0], wall thickness 0.5m,
  // with carved 2.0m front doorway at x in [-1.0, 1.0], y in [0.0, 2.5], z in [2.5, 3.25].
  const halfShellW = 3.0;
  const halfShellD = 3.0;
  const wallT = 0.5;
  const wallTopY = 3.25;
  const doorClearWidthM = 2.0; // >= 1.8m C11 building gate
  const doorHalfM = doorClearWidthM * 0.5; // 1.0m
  const doorClearHeightM = 2.5;
  const ownerNum = 11300 + buildingIndex;

  const colliders = Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_back`,
      spec.id,
      0,
      'exterior_wall_back',
      -halfShellW,
      0,
      -halfShellD,
      halfShellW,
      wallTopY,
      -halfShellD + wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_west`,
      spec.id,
      0,
      'exterior_wall_west',
      -halfShellW,
      0,
      -halfShellD + wallT,
      -halfShellW + wallT,
      wallTopY,
      halfShellD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_east`,
      spec.id,
      0,
      'exterior_wall_east',
      halfShellW - wallT,
      0,
      -halfShellD + wallT,
      halfShellW,
      wallTopY,
      halfShellD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_front_west`,
      spec.id,
      0,
      'exterior_wall_front_west',
      -halfShellW,
      0,
      halfShellD - wallT,
      -doorHalfM,
      wallTopY,
      halfShellD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_east`,
      spec.id,
      0,
      'exterior_wall_front_east',
      doorHalfM,
      0,
      halfShellD - wallT,
      halfShellW,
      wallTopY,
      halfShellD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      -doorHalfM,
      doorClearHeightM,
      halfShellD - wallT,
      doorHalfM,
      wallTopY,
      halfShellD
    ),
  ]);

  const floors = Object.freeze([
    Object.freeze({
      id: ownerNum * 10 + 1,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: -2.25,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const mainPortalId = `${spec.id}_portal_main_entrance`;
  const innerPortalId = `${spec.id}_portal_back_bay`;

  const portals = Object.freeze([
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.25, z: halfShellD }),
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
      center: Object.freeze({ x: 0, y: 1.25, z: 0 }),
      normal: Object.freeze({ x: 0, y: 0, z: -1 }),
      width: 1.8,
      height: 2.25,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.625, z: 1.25 }),
        halfExtents: Object.freeze({ x: 2.5, y: 1.625, z: 1.25 }),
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
        center: Object.freeze({ x: 0, y: 1.625, z: -1.25 }),
        halfExtents: Object.freeze({ x: 2.5, y: 1.625, z: 1.25 }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3]),
      adjacentPortals: Object.freeze([innerPortalId]),
    }),
  ]);

  const signboardOffset = Object.freeze({ x: 1.45, y: 2.2, z: 3.35 });

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_premises_main_entrance`,
      socketRole: 'premises_main_entrance',
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeSocketTransform('door_approach', { x: 0, y: 0, z: 4.35 }, Math.PI),
      contactLocal: makeSocketTransform('door_contact', { x: 0, y: 0, z: 3.0 }, Math.PI),
      exitLocal: makeSocketTransform('door_exit', { x: 0, y: 0, z: 1.85 }, Math.PI),
      actorAnchor: 'feet',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_premises_primary_workstation`,
      socketRole: 'premises_primary_workstation',
      entityId: spec.id,
      floorId: 0,
      actionId: `${spec.actionId}_workstation`,
      approachLocal: makeSocketTransform('work_approach', { x: 0, y: 0, z: 0.9 }, Math.PI),
      contactLocal: makeSocketTransform('work_contact', { x: 0, y: 0, z: 0.15 }, Math.PI),
      exitLocal: makeSocketTransform('work_exit', { x: 0, y: 0, z: 1.25 }, 0),
      actorAnchor: 'feet',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_premises_lease_plaque`,
      socketRole: 'premises_lease_plaque',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_workshop_lease_plaque',
      approachLocal: makeSocketTransform('plaque_approach', { x: 1.45, y: 0, z: 4.25 }, Math.PI),
      contactLocal: makeSocketTransform('plaque_contact', signboardOffset, 0),
      exitLocal: makeSocketTransform('plaque_exit', { x: 1.45, y: 0, z: 4.45 }, 0),
      actorAnchor: 'feet',
      approachRadius: 1.1,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? 3,
    sharedMaterialKeys: WORKSHOP_BUILDING_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: MCH_BLD_VOXEL_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.premisesCategory,
    polityId: spec.polityId,
    stories: 1,
    roofStyle: 'stepped_artisan_gable',
    shopMotif: spec.interactionPurpose,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM,
    doorClearHeightM,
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
    i18nKey,
    i18nLoreKey,
    category: 'building',
    domain: 'premises',
    baseClass: 'LeasablePremisesArchetypeBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: measured.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    discoveryMeta,

    createInstance() {
      return new LeasablePremisesArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        premisesCategory: spec.premisesCategory,
        isCommercialAllowed: true,
        isResidentialAllowed: true,
        weeklyRentGp: spec.weeklyRentGp,
        securityDepositGp: spec.weeklyRentGp * 2,
        minLeaseWeeks: 1,
        weeklyUpkeepGp: Math.max(5, Math.round(spec.weeklyRentGp * 0.12)),
        landlordNpcId: spec.landlordNpcId,
        strictRentBounds: true,
        interiorGridSpec: {
          gridW: 10,
          gridD: 10,
          ceilingH: 3.25,
          cellSizeM: 0.75,
          entranceCell: { x: 5, z: 9 },
        },
        signboardAnchorSpec: {
          localOffset: signboardOffset,
          yawRad: 0,
          vacantPlaqueTextZh: `${spec.name}招租`,
          defaultShopPlaqueZh: `${spec.name}木牌`,
        },
        workstationAndTrafficSpec: {
          maxWorkstationSlots: 6,
          maxStaffHeadcount: 4,
          baseDailyCustomerFootfall: 20,
          maxConcurrentPatrons: 10,
          avgSpendPerCustomerGp: 3.2,
        },
      });
    },

    buildVisual(ctx = {}) {
      return buildWorkshopVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

let buildingCounter = 0;

export const ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES = Object.freeze(
  WORKSHOP_CATALOG_SPECS.map((spec) => {
    if (spec.category === 'building') {
      buildingCounter += 1;
      return upgradeArtisanWorkshopPart2Entry(
        upgradeArtisanWorkshopPart1Entry(createWorkshopBuildingEntry(spec, buildingCounter))
      );
    }
    if (spec.category === 'prop') {
      return upgradeArtisanWorkshopPart2Entry(
        upgradeArtisanWorkshopPart1Entry(createPropApparatusEntry(spec))
      );
    }
    return upgradeArtisanWorkshopPart2Entry(
      upgradeArtisanWorkshopPart1Entry(createFurnishingMachineEntry(spec))
    );
  })
);

if (DESCRIPTOR_METRICS_BY_ID.size !== ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES.length) {
  const knownIds = new Set(ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

let _loadScopeSeq = 0;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: 'v2_sculpted',
  domain: 'premises',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'PlaceableInteriorFurnishingBase',
    'LeasablePremisesArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES,

  async load(scope = null) {
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(
      ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES.map((entry) => entry.createInstance())
    );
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
        _loadScopeSeq += 1;
        try {
          const tracked = activeScope.trackDisposable(
            () => {
              cancelScope = null;
              dispose();
            },
            { id: `pack_load_${PACK_ID}_${_loadScopeSeq}`, category: 'disposable' }
          );
          if (tracked && typeof tracked.release === 'function' && !disposed) {
            cancelScope = () => tracked.release();
          }
        } catch (err) {
          disposed = true;
          throw err;
        }
      }
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES,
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
        '[pack_c11_artisan_workshops_and_machines] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
        registry.registerLeasablePremisesArchetype(inst);
      } else {
        registry.registerIsekaiRelicOrArtifact(inst);
      }
      count += 1;
    }
    return count;
  },
});

export {
  NINE_CANONICAL_POLITY_IDS,
  SHARED_WORKSHOP_MATERIAL_KEY,
  WORKSHOP_CATALOG_SPECS,
  WORKSHOP_BUILDING_MATERIAL_KEYS,
  WORKSHOP_SHARED_MATERIAL_KEYS,
  inspectWorkshopFacadeRelief,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c11_mch_hand_crank_butter_churn: Object.freeze({ mod: _p2Mod0, vs: 0.015, span: Object.freeze([90, 90, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5475, y: 0.0, z: -0.345 }), max: Object.freeze({ x: 0.5475, y: 1.35, z: 0.345 }) }) }),
  c11_mch_tailor_steam_press_board: Object.freeze({ mod: _p2Mod1, vs: 0.0165, span: Object.freeze([112, 78, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8085, y: 0.0, z: -0.3053 }), max: Object.freeze({ x: 0.8085, y: 1.254, z: 0.3053 }) }) }),
  c11_mch_malt_roast_stir_kiln: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([116, 136, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0.0, z: -0.88 }), max: Object.freeze({ x: 1.08, y: 2.64, z: 0.88 }) }), kineticParts: [], furnishingMeta: {"id": "c11_mch_malt_roast_stir_kiln", "category": "furnishing", "placement": "floor", "footprintM": [2.16, 1.76], "heightM": 2.64, "interactionSockets": [{"id": "stoking_firebox_front", "role": "stoke_firebox", "position": [-0.2, 0, 0.68], "facing": [0, 0, -1]}, {"id": "malt_cooling_tray_side", "role": "rake_malt", "position": [0.66, 0, 0.8], "facing": [0, 0, -1]}, {"id": "flywheel_crank_east", "role": "turn_stirrer", "position": [0.48, 0, 0], "facing": [-1, 0, 0]}]} }),
  c11_mch_quench_fume_hood_trough: Object.freeze({ mod: _p3Mod1, vs: 0.016, span: Object.freeze([112, 128, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.824, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 0.824, y: 1.984, z: 0.48 }) }) }),
  c11_mch_redbrick_glass_kiln: Object.freeze({ mod: _p3Mod2, vs: 0.02, span: Object.freeze([116, 136, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0.0, z: -0.88 }), max: Object.freeze({ x: 1.08, y: 2.64, z: 0.88 }) }), kineticParts: [] }),
  c11_mch_twin_gear_bellows_forge: Object.freeze({ mod: _p3Mod3, vs: 0.02, span: Object.freeze([126, 136, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.18, y: 0.0, z: -0.74 }), max: Object.freeze({ x: 1.18, y: 2.64, z: 0.74 }) }), kineticParts: [] }),
  c11_mch_water_drop_forge_hammer: Object.freeze({ mod: _p3Mod4, vs: 0.02, span: Object.freeze([128, 128, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0.0, z: -0.88 }), max: Object.freeze({ x: 1.2, y: 2.48, z: 0.88 }) }) }),
  c11_mch_fruitwood_cured_smokehouse: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([156, 160, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -5.48, y: 0.0, z: -4.64 }), max: Object.freeze({ x: 5.48, y: 12.48, z: 4.64 }) }), kineticParts: [{"node": "smokehouse_ham_guild_sign", "mode": "hinge", "axis": [0, 0, 1], "pivot": [1.4, 2.8, 4.04], "amplitude": 0.085, "speed": 1.15}], furnishingMeta: {"interactionSockets": [{"id": "sock_smokehouse_front_door", "approachLocal": {"position": {"x": -2.28, "y": 0.16, "z": 4.28}}, "contactLocal": {"position": {"x": -2.28, "y": 0.16, "z": 3.32}}, "exitLocal": {"position": {"x": -2.28, "y": 0.16, "z": 2.52}}}, {"id": "sock_smokehouse_east_door", "approachLocal": {"position": {"x": 4.12, "y": 0.16, "z": 1.88}}, "contactLocal": {"position": {"x": 3.32, "y": 0.16, "z": 1.88}}, "exitLocal": {"position": {"x": 2.52, "y": 0.16, "z": 1.88}}}, {"id": "sock_smokehouse_guild_sign", "approachLocal": {"position": {"x": 1.4, "y": 0.16, "z": 4.44}}, "contactLocal": {"position": {"x": 1.4, "y": 2.24, "z": 4.04}}, "exitLocal": {"position": {"x": 1.4, "y": 0.16, "z": 4.6}}, "part": "smokehouse_ham_guild_sign"}, {"id": "sock_smokehouse_curing_station", "approachLocal": {"position": {"x": -2.44, "y": 0.16, "z": 1.56}}, "contactLocal": {"position": {"x": -1.8, "y": 0.96, "z": 1.56}}, "exitLocal": {"position": {"x": -2.44, "y": 0.16, "z": 1.88}}}, {"id": "sock_smokehouse_firebox_light", "approachLocal": {"position": {"x": -0.68, "y": 0.16, "z": -5.08}}, "contactLocal": {"position": {"x": -0.68, "y": 0.88, "z": -4.6}}, "exitLocal": {"position": {"x": -0.68, "y": 0.16, "z": -5.16}}}]} }),
  c11_mch_twin_granite_stone_mill: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([168, 120, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -5.96, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.96, y: 9.12, z: 4.48 }) }), kineticParts: [{"id": "mill_oak_waterwheel", "node": "mill_oak_waterwheel", "kind": "spin", "axis": [1, 0, 0], "pivot": [-4.16, 1.92, -0.16], "speedRadPerSec": 0.75}, {"id": "mill_granite_runner_stones", "node": "mill_granite_runner_stones", "kind": "spin", "axis": [0, 1, 0], "pivot": [-0.96, 1.12, -0.16], "speedRadPerSec": 1.4}, {"id": "mill_overhead_crown_gear", "node": "mill_overhead_crown_gear", "kind": "spin", "axis": [1, 0, 0], "pivot": [-1.76, 2.08, -0.16], "speedRadPerSec": 1.1}], furnishingMeta: {"category": "twin_granite_stone_mill", "stories": 2, "floors": 2, "storageProfile": {"kind": "grain_and_flour_bin", "slots": 24}, "interactionSockets": [{"id": "sock_south_mill_portal", "kind": "portal", "position": {"x": 1.28, "y": 0.16, "z": 3.68}, "approachLocal": {"position": {"x": 1.28, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": 1.28, "y": 0.16, "z": 3.68}}, "exitLocal": {"position": {"x": 1.28, "y": 0.16, "z": 3.04}}, "facingDeg": 180}, {"id": "sock_millstone_station", "kind": "station", "position": {"x": 0, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": 0.64, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": 0.8, "y": 0.16, "z": 0.32}}, "facingDeg": 270}, {"id": "sock_waterwheel_clutch", "kind": "control", "position": {"x": -2.24, "y": 0.16, "z": 0.8}, "approachLocal": {"position": {"x": -1.76, "y": 0.16, "z": 1.28}}, "contactLocal": {"position": {"x": -2.24, "y": 0.16, "z": 0.8}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": 1.28}}, "facingDeg": 0}, {"id": "sock_milled_flour_storage", "kind": "storage", "position": {"x": 2.72, "y": 0.16, "z": 1.92}, "approachLocal": {"position": {"x": 2.08, "y": 0.16, "z": 1.92}}, "contactLocal": {"position": {"x": 2.72, "y": 0.16, "z": 1.92}}, "exitLocal": {"position": {"x": 2.08, "y": 0.16, "z": 2.24}}, "facingDeg": 90}, {"id": "sock_granary_hopper_storage", "kind": "storage", "position": {"x": -0.96, "y": 3.28, "z": -0.16}, "approachLocal": {"position": {"x": 0, "y": 3.28, "z": -0.16}}, "contactLocal": {"position": {"x": -0.96, "y": 3.28, "z": -0.16}}, "exitLocal": {"position": {"x": 0.16, "y": 3.28, "z": 0.32}}, "facingDeg": 270}]} }),
  c11_mch_alchemy_copper_still_tower: Object.freeze({ mod: _p45Mod0, vs: 0.025, span: Object.freeze([76, 92, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8, y: 0.0, z: -0.3375 }), max: Object.freeze({ x: 0.8, y: 2.175, z: 0.3375 }) }) }),
  c11_mch_cane_iron_roller_crusher: Object.freeze({ mod: _p45Mod1, vs: 0.02, span: Object.freeze([76, 72, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.68, y: 0.0, z: -0.56 }), max: Object.freeze({ x: 0.68, y: 1.34, z: 0.56 }) }) }),
  c11_mch_clockwork_chime_calibrator: Object.freeze({ mod: _p45Mod2, vs: 0.016, span: Object.freeze([86, 84, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.608, y: 0.0, z: -0.336 }), max: Object.freeze({ x: 0.608, y: 1.344, z: 0.336 }) }) }),
  c11_mch_copper_wire_drawbench: Object.freeze({ mod: _p45Mod3, vs: 0.018, span: Object.freeze([112, 80, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.864, y: 0.0, z: -0.27 }), max: Object.freeze({ x: 0.864, y: 1.368, z: 0.27 }) }) }),
  c11_mch_honey_spin_extractor_vat: Object.freeze({ mod: _p45Mod4, vs: 0.03125, span: Object.freeze([62, 60, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6563, y: 0.0, z: -0.75 }), max: Object.freeze({ x: 0.6563, y: 1.7188, z: 0.75 }) }) }),
  c11_mch_icehouse_pulley_hoist: Object.freeze({ mod: _p45Mod5, vs: 0.035, span: Object.freeze([76, 82, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.155, y: 0.0, z: -0.7875 }), max: Object.freeze({ x: 1.155, y: 2.695, z: 0.7875 }) }) }),
  c11_mch_leadscrew_precision_lathe: Object.freeze({ mod: _p45Mod6, vs: 0.016, span: Object.freeze([124, 104, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.896, y: 0.0, z: -0.368 }), max: Object.freeze({ x: 0.896, y: 1.584, z: 0.368 }) }) }),
  c11_mch_leather_tanning_tumbler: Object.freeze({ mod: _p45Mod7, vs: 0.025, span: Object.freeze([92, 80, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9875, y: 0.0, z: -0.5625 }), max: Object.freeze({ x: 0.9875, y: 1.675, z: 0.5625 }) }) }),
  c11_mch_luthier_steam_rib_bender: Object.freeze({ mod: _p45Mod8, vs: 0.02, span: Object.freeze([92, 74, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0.0, z: -0.44 }), max: Object.freeze({ x: 0.88, y: 1.48, z: 0.44 }) }) }),
  c11_mch_movable_lead_type_press: Object.freeze({ mod: _p45Mod9, vs: 0.02, span: Object.freeze([104, 108, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0.0, z: -0.56 }), max: Object.freeze({ x: 0.96, y: 2.1, z: 0.56 }) }) }),
  c11_mch_oak_screw_wine_press: Object.freeze({ mod: _p45Mod10, vs: 0.02, span: Object.freeze([80, 94, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0.0, z: -0.68 }), max: Object.freeze({ x: 0.72, y: 1.84, z: 0.68 }) }) }),
  c11_mch_olive_stone_edge_press: Object.freeze({ mod: _p45Mod11, vs: 0.02, span: Object.freeze([116, 84, 86]), bounds: Object.freeze({ min: Object.freeze({ x: -0.98, y: 0.0, z: -0.71 }), max: Object.freeze({ x: 0.98, y: 1.54, z: 0.71 }) }) }),
  c11_mch_pottery_kick_throw_wheel: Object.freeze({ mod: _p45Mod12, vs: 0.02, span: Object.freeze([88, 78, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8, y: 0.0, z: -0.52 }), max: Object.freeze({ x: 0.8, y: 1.54, z: 0.52 }) }) }),
  c11_mch_sheet_metal_flattener: Object.freeze({ mod: _p45Mod13, vs: 0.025, span: Object.freeze([72, 76, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6875, y: 0.0, z: -0.5125 }), max: Object.freeze({ x: 0.6875, y: 1.675, z: 0.5125 }) }) }),
  c11_mch_spice_wind_winnow_sifter: Object.freeze({ mod: _p45Mod14, vs: 0.016, span: Object.freeze([112, 104, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.768, y: 0.0, z: -0.416 }), max: Object.freeze({ x: 0.768, y: 1.568, z: 0.416 }) }) }),
  c11_mch_mint_screw_coining_press: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([68, 72, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0156, y: 0, z: -0.4531 }), max: Object.freeze({ x: 1.0156, y: 2.1563, z: 0.4531 }) }) }),
  c11_mch_veinsilver_assay_crucible: Object.freeze({ mod: _p6aMod1, vs: 0.03125, span: Object.freeze([58, 68, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7656, y: 0, z: -0.5156 }), max: Object.freeze({ x: 0.7656, y: 2.0938, z: 0.5156 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
