/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/index.js
 * Wave 8 Track C Round C10 Subagent 7/10: `pack_c10_farmlands_pastures_and_fences`
 *
 * 32 pastoral countryside border, farmland crop/vegetable ridge, fence/dry-stone wall,
 * and rural labor/creekside micro-voxel assets (domain: 'buildings_rural', ID prefix `c10_frm_`,
 * iconRecipe prefix `icon_c10_frm_`):
 *   1. 11 farmland grain plots, irrigated paddies, vegetable ridges, trellises & sunning yard
 *   2. 10 dry-stone mossy walls, pasture fences, latched double gates, wattle hurdles & ditches
 *   3. 11 rural labor & creekside apparatus (including 2 ten-layer 4-facade relief rural buildings
 *      with -2.25m submerged foundation skirts and doorClearWidthM >= 1.6m)
 *
 * Strict hygiene:
 * - Only 4-level relative imports to PolymorphicBaseClasses.js and validators.js plus local ./ modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives, zero banned jargon,
 *   and zero top-level object3D/geometry allocations.
 */

import {
  ArchitecturalBuildingBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  FARMLAND_PLOTS_AND_FENCES_SPECS,
  sculptFarmlandPlotOrFence,
} from './farmlandPlotsAndFencesSculptors.js';
import {
  RURAL_BUILDING_FOUNDATION_MIN_Y,
  RURAL_BUILDING_VOXEL_SIZE,
  RURAL_LABOR_AND_BUILDINGS_SPECS,
  sculptRuralLaborBuilding,
  sculptRuralLaborProp,
} from './ruralLaborAndBuildingsSculptors.js';
import {
  SHARED_RURAL_MATERIALS,
  buildRuralFarmlandVisualHandle,
} from './farmlandVoxelEngine.js';
import { upgradePart1RuralEntry } from './mastercraftPart1.js';
import { upgradePart2RuralEntry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import rawDescriptorMetrics from './descriptorMetrics.json' with { type: 'json' };
import * as _p2Mod0 from './cul_p2_thatched_beehive_rack.js';
import * as _p3Mod0 from './p3a_clay_rainwater_cistern.js';
import * as _p3s2Mod0 from './p3b_c10_frm_timber_water_windmill.js';
import * as _p3s2Mod1 from './p3b_c10_frm_tool_thatch_shed.js';
import * as _p45Mod0 from './p5p_birch_wattle_hurdle.js';
import * as _p45Mod1 from './p5p_crossed_log_corral_fence.js';
import * as _p45Mod2 from './p5p_latched_double_wood_gate.js';
import * as _p45Mod3 from './p5p_rammed_earth_low_wall.js';
import * as _p45Mod4 from './p5p_sharpened_stake_palisade.js';
import * as _p45Mod5 from './p5p_shepherd_cairn_marker.js';
import * as _p45Mod6 from './p5p_split_firewood_stack.js';
import * as _p45Mod7 from './p5p_stone_mill_grinding_deck.js';
import * as _p45Mod8 from './p5p_stone_roller_thresh_yard.js';
import * as _p45Mod9 from './p5p_stonepost_hitching_rail.js';
import * as _p6aMod0 from './p6a_c10_frm_fieldside_waterjar_stand.js';
import * as _p6bMod0 from './p6b_c10_frm_grain_sunning_stone_yard.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_frm_creekside_wash_steps.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_frm_domed_tall_haystack.js';
import * as _w8aMod2 from './standalone/w8_atomic_c10_frm_field_stone_drain_ditch.js';
import * as _w8aMod3 from './standalone/w8_atomic_c10_frm_morningglory_bamboo_fence.js';
import * as _w8aMod4 from './standalone/w8_atomic_c10_frm_mossy_drystone_wall.js';
import * as _w8aMod5 from './standalone/w8_atomic_c10_frm_scarecrow_guard_mound.js';

export { FARMLAND_PLOTS_AND_FENCES_SPECS, RURAL_LABOR_AND_BUILDINGS_SPECS };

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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'BiomeAndLandformBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function makeBuildingGeometryContract(spec) {
  const { id, ownerNum, halfW, halfD, wallHeightM, maxTopY, floorElevationsM, doorClearWidthM, doorClearHeightM } =
    spec;
  const wallT = 0.5;
  const frontHalfDoor = doorClearWidthM * 0.5;
  const sideHalfDoor = 0.875;

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round4(minX), y: round4(minY), z: round4(minZ) }),
        max: Object.freeze({ x: round4(maxX), y: round4(maxY), z: round4(maxZ) }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, RURAL_BUILDING_FOUNDATION_MIN_Y, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -frontHalfDoor, wallHeightM, halfD),
    mkCol('front_right', 'wall_front_right', frontHalfDoor, 0, halfD - wallT, halfW, wallHeightM, halfD),
    mkCol(
      'front_lintel',
      'wall_front_lintel',
      -frontHalfDoor,
      doorClearHeightM,
      halfD - wallT,
      frontHalfDoor,
      wallHeightM,
      halfD
    ),
    mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallHeightM, -halfD + wallT),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallHeightM, halfD - wallT),
    mkCol('east_north', 'wall_east_north', halfW - wallT, 0, -halfD + wallT, halfW, wallHeightM, -sideHalfDoor),
    mkCol('east_south', 'wall_east_south', halfW - wallT, 0, sideHalfDoor, halfW, wallHeightM, halfD - wallT),
    mkCol('east_lintel', 'wall_east_lintel', halfW - wallT, 2.75, -sideHalfDoor, halfW, wallHeightM, sideHalfDoor),
  ]);

  const floors = Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? RURAL_BUILDING_FOUNDATION_MIN_Y : round4(topY - 0.25),
        topY,
        y: topY,
        minX: round4(-halfW + 1.0),
        maxX: round4(halfW - 1.0),
        minZ: round4(-halfD + 1.0),
        maxZ: round4(halfD - 1.0),
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );

  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_main_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: round4(doorClearHeightM * 0.5), z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: `${id}_portal_side_east`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: halfW, y: 1.375, z: 0 }),
      normal: Object.freeze({ x: 1, y: 0, z: 0 }),
      width: 1.75,
      height: 2.75,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const roomH = Math.max(2.5, nextY - fY);
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: round4(fY + roomH * 0.5), z: 0 }),
          halfExtents: Object.freeze({
            x: round4(halfW - 0.75),
            y: round4(roomH * 0.5),
            z: round4(halfD - 0.75),
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals:
          idx === 0
            ? Object.freeze([`${id}_portal_main_front`, `${id}_portal_side_east`])
            : Object.freeze([]),
      });
    })
  );

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: RURAL_BUILDING_FOUNDATION_MIN_Y, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
  });

  return { bounds, colliders, buildingMeta };
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze(['farmland_pasture', 'rural_village', 'river_meadow']),
    climateTags: Object.freeze(['temperate']),
    cultureTags: Object.freeze(['polity_morningstar', 'homestead_slow_life']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createPolymorphicInstance(entry, spec) {
  if (spec.baseClass === 'ArchitecturalBuildingBase') {
    const inst = new ArchitecturalBuildingBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      buildingRole: spec.buildingRole,
      voxelSize: RURAL_BUILDING_VOXEL_SIZE,
      stories: spec.stories,
      hasDormers: true,
      hasChimney: false,
    });
    inst.discoveryMeta = entry.discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'BiomeAndLandformBase') {
    const palValues = Object.values(spec.palette);
    const inst = new BiomeAndLandformBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      biomeKey: `rural_${entry.id}`,
      elevationRange: [0.5, 24.0],
      moistureRange: [0.35, 0.85],
      temperatureRange: [0.2, 0.78],
      topTurfPalette: palValues.slice(0, 3),
      subSoilPalette: palValues.slice(1, 3),
      cliffStrataPalette: palValues.slice(2, 4),
      weatherPreference: 'clear_autumn',
      ambientMood: 'explore',
      floraTypes: [entry.id],
      sampleElevationFn(wx, wz) {
        return Math.round(Math.sin(wx * 0.2) * Math.cos(wz * 0.2) * 0.04 * 1000) / 1000;
      },
      stampWonderFn(painter, wx, wy, wz) {
        if (painter && typeof painter.addBox === 'function') {
          painter.addBox(wx - 0.4, wy, wz - 0.4, 0.8, 0.4, 0.8, palValues[0]);
        }
      },
    });
    inst.discoveryMeta = entry.discoveryMeta;
    return inst;
  }

  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    icon: entry.iconRecipe.recipeId,
    tags: [...entry.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.guildRank || 'E',
    appraisalDifficultyDc: 8 + spec.rarityTier,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: entry.name,
      maskedLoreZh: entry.lore,
      apparentRarity: 'common',
      disguisedStats: { ruralTier: spec.rarityTier },
      suspiciousAuraHintZh: '带着泥土与草木气息的农庄实用构造。',
    },
    revealedTrueState: {
      trueNameZh: entry.name,
      trueLoreZh: entry.lore,
      alignmentAspect: 'blessed',
      trueRarity: spec.rarityTier >= 2 ? 'rare' : 'common',
      trueStats: { ruralTier: spec.rarityTier, blueprintReady: 1 },
      passivePowers: ['pastoral_homestead_harmony'],
    },
  });
  inst.discoveryMeta = entry.discoveryMeta;
  return inst;
}

function createFarmlandPackEntry(spec, groupSource) {
  const isBuilding = spec.category === 'building';
  const isFlora = spec.category === 'flora';
  const cap = ASSET_BUDGETS[spec.category];
  const sharedMats = SHARED_RURAL_MATERIALS[spec.category];
  const voxelSizeMeters = isBuilding ? RURAL_BUILDING_VOXEL_SIZE : spec.voxelSizeMeters;

  const i18nKey = `pack.c10.buildings_rural.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.buildings_rural.${spec.id}.lore`;
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  let bounds;
  let colliders;
  let buildingMeta;

  if (isBuilding) {
    const bContract = makeBuildingGeometryContract(spec);
    bounds = bContract.bounds;
    colliders = bContract.colliders;
    buildingMeta = bContract.buildingMeta;
  } else {
    const halfX = round4(spec.grid.sx * voxelSizeMeters * 0.5);
    const halfZ = round4(spec.grid.sz * voxelSizeMeters * 0.5);
    const maxY = round4(spec.grid.sy * voxelSizeMeters);
    bounds = Object.freeze({
      min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
      max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
    });
    colliders = Object.freeze([
      Object.freeze({
        id: `col_${spec.id}`,
        kind: 'aabb',
        layerMask: isFlora ? 2 : 1,
        isTrigger: isFlora,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: spec.category,
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
          max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
        }),
      }),
    ]);
  }

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: isFlora ? 'instanced_micro_voxel' : 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: sharedMats.length,
    sharedMaterialKeys: sharedMats,
    instanced: isFlora,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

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
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedMats[0]]),
    secondaryMaterialIds: Object.freeze([sharedMats[Math.min(1, sharedMats.length - 1)]]),
    fixedMaterialIds: Object.freeze([sharedMats[sharedMats.length - 1]]),
  });

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'buildings_rural',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    ...(isBuilding ? { allowSubmergedBelowZero: true, buildingMeta } : {}),
    bounds,
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance() {
      return createPolymorphicInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      let vol;
      if (isBuilding) {
        vol = sculptRuralLaborBuilding(spec);
      } else if (groupSource === 'plots_fences') {
        vol = sculptFarmlandPlotOrFence(spec);
      } else {
        vol = sculptRuralLaborProp(spec);
      }
      return buildRuralFarmlandVisualHandle(entry, vol, ctx, {
        rarityTier: spec.rarityTier,
        blueprintEligible: true,
      });
    },
  };

  return Object.freeze(entry);
}

const upgradeRuralEntry = (entry) => upgradePart2RuralEntry(upgradePart1RuralEntry(entry));

export const FARMLAND_PLOT_AND_FENCE_ENTRIES = Object.freeze(
  FARMLAND_PLOTS_AND_FENCES_SPECS.map((s) => upgradeRuralEntry(createFarmlandPackEntry(s, 'plots_fences')))
);

export const RURAL_LABOR_AND_BUILDING_ENTRIES = Object.freeze(
  RURAL_LABOR_AND_BUILDINGS_SPECS.map((s) => upgradeRuralEntry(createFarmlandPackEntry(s, 'labor_buildings')))
);

export const ALL_FARMLAND_RURAL_ENTRIES = Object.freeze([
  ...FARMLAND_PLOT_AND_FENCE_ENTRIES,
  ...RURAL_LABOR_AND_BUILDING_ENTRIES,
]);

const PACK_ID = 'pack_c10_farmlands_pastures_and_fences';
const PACK_VERSION = '1.0.0';
const PACK_DOMAIN = 'buildings_rural';
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const UNSCOPED_LOAD_KEY = Object.freeze({});
const REGISTRY_TARGETS_BY_BASE_CLASS = Object.freeze({
  ArchitecturalBuildingBase: Object.freeze({
    method: 'registerBuildingArchetype',
    mapKey: 'buildingArchetypes',
  }),
  BiomeAndLandformBase: Object.freeze({
    method: 'registerBiome',
    mapKey: 'biomes',
  }),
  IsekaiRelicAndGuildArtifactBase: Object.freeze({
    method: 'registerIsekaiRelicOrArtifact',
    mapKey: 'isekaiRelicsAndArtifacts',
  }),
});

function hasOwn(obj, key) {
  return obj !== null && obj !== undefined && Object.prototype.hasOwnProperty.call(obj, key);
}

function assertPlainDataRecord(value, label, allowedKeys = null) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`[${PACK_ID}] ${label} must be a plain object`);
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    throw new TypeError(`[${PACK_ID}] ${label} must have a plain object prototype`);
  }
  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DANGEROUS_KEYS.has(key)) {
      throw new TypeError(`[${PACK_ID}] Forbidden key "${key}" in ${label}`);
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) {
      throw new TypeError(`[${PACK_ID}] Accessor property "${key}" is forbidden in ${label}`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new Error(`[${PACK_ID}] Unexpected key "${key}" in ${label}`);
    }
  }
  if (allowedKeys) {
    for (const req of allowedKeys) {
      if (!hasOwn(value, req)) {
        throw new Error(`[${PACK_ID}] Missing required key "${req}" in ${label}`);
      }
    }
  }
}

function assertPositiveSafeInt(value, label) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`[${PACK_ID}] ${label} must be a positive safe integer, received ${String(value)}`);
  }
  return value;
}

function buildVerifiedMetricsIndex(raw, expectedEntries) {
  assertPlainDataRecord(raw, 'descriptorMetrics', METRICS_TOP_KEYS);
  if (raw.version !== 1) {
    throw new Error(`[${PACK_ID}] descriptorMetrics.version must be 1, received ${String(raw.version)}`);
  }
  if (raw.packId !== PACK_ID) {
    throw new Error(`[${PACK_ID}] descriptorMetrics.packId mismatch: ${String(raw.packId)}`);
  }
  if (!Array.isArray(raw.rows)) {
    throw new TypeError(`[${PACK_ID}] descriptorMetrics.rows must be an array`);
  }

  const expectedIds = new Set();
  for (let i = 0; i < expectedEntries.length; i += 1) {
    expectedIds.add(expectedEntries[i].id);
  }

  const byId = new Map();
  let prevId = null;
  for (let i = 0; i < raw.rows.length; i += 1) {
    const row = raw.rows[i];
    const rowLabel = `descriptorMetrics.rows[${i}]`;
    assertPlainDataRecord(row, rowLabel, METRICS_ROW_KEYS);
    if (
      typeof row.id !== 'string' ||
      row.id.length === 0 ||
      row.id !== row.id.trim() ||
      /\s/.test(row.id) ||
      DANGEROUS_KEYS.has(row.id)
    ) {
      throw new TypeError(`[${PACK_ID}] Invalid row id at ${rowLabel}`);
    }
    if (prevId !== null && prevId > row.id) {
      throw new Error(`[${PACK_ID}] descriptorMetrics.rows must be sorted ascending by id ("${row.id}" after "${prevId}")`);
    }
    prevId = row.id;
    if (byId.has(row.id)) {
      throw new Error(`[${PACK_ID}] Duplicate descriptorMetrics row for "${row.id}"`);
    }
    if (!expectedIds.has(row.id)) {
      throw new Error(`[${PACK_ID}] Unexpected descriptorMetrics row for "${row.id}"`);
    }
    if (typeof row.inputDigest !== 'string' || !SHA256_HEX_RE.test(row.inputDigest)) {
      throw new Error(`[${PACK_ID}] Invalid inputDigest for "${row.id}"`);
    }

    const metricsLabel = `${rowLabel}.metrics`;
    assertPlainDataRecord(row.metrics, metricsLabel);
    const verifiedColors = assertPositiveSafeInt(row.metrics.verifiedColors, `${metricsLabel}.verifiedColors`);
    const verifiedVertices = assertPositiveSafeInt(row.metrics.verifiedVertices, `${metricsLabel}.verifiedVertices`);

    if (hasOwn(row.metrics, 'lod0')) {
      const lod0 = row.metrics.lod0;
      const lod0Label = `${metricsLabel}.lod0`;
      assertPlainDataRecord(lod0, lod0Label);
      if (hasOwn(lod0, 'distinctColors') && lod0.distinctColors !== verifiedColors) {
        throw new Error(`[${PACK_ID}] Inconsistent verifiedColors vs lod0.distinctColors for "${row.id}"`);
      }
      if (hasOwn(lod0, 'vertexCount') && lod0.vertexCount !== verifiedVertices) {
        throw new Error(`[${PACK_ID}] Inconsistent verifiedVertices vs lod0.vertexCount for "${row.id}"`);
      }
    }

    byId.set(row.id, Object.freeze({ verifiedColors, verifiedVertices }));
  }

  for (const id of expectedIds) {
    if (!byId.has(id)) {
      throw new Error(`[${PACK_ID}] Missing descriptorMetrics row for "${id}"`);
    }
  }

  return byId;
}

function isOwnedDisposable(entry, inst) {
  return Boolean(
    inst &&
      typeof inst === 'object' &&
      inst !== entry &&
      inst !== entry.polymorphicInstance &&
      typeof inst.dispose === 'function'
  );
}

function disposeOwnedList(items) {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    try {
      items[i].dispose();
    } catch (_err) {
      // Continue releasing remaining owned instances without masking earlier errors.
    }
  }
  items.length = 0;
}

function materializeEntries(activeEntries, metricsById = null) {
  const seenIds = new Set();
  const resolvedMetrics = metricsById ? [] : null;
  for (let i = 0; i < activeEntries.length; i += 1) {
    const entry = activeEntries[i];
    if (
      !entry ||
      typeof entry !== 'object' ||
      typeof entry.id !== 'string' ||
      entry.id.trim().length === 0 ||
      DANGEROUS_KEYS.has(entry.id)
    ) {
      throw new TypeError(`[${PACK_ID}] Invalid asset entry at index ${i}`);
    }
    if (seenIds.has(entry.id)) {
      throw new Error(`[${PACK_ID}] Duplicate asset entry id "${entry.id}"`);
    }
    seenIds.add(entry.id);
    if (typeof entry.createInstance !== 'function') {
      throw new TypeError(`[${PACK_ID}] Asset entry "${entry.id}" is missing createInstance()`);
    }
    if (metricsById) {
      const metric = metricsById.get(entry.id);
      if (!metric) {
        throw new Error(`[${PACK_ID}] Missing verified descriptor metrics for "${entry.id}"`);
      }
      resolvedMetrics.push(metric);
    }
  }

  const instances = [];
  const records = metricsById ? [] : null;
  const ownedDisposables = [];
  try {
    for (let i = 0; i < activeEntries.length; i += 1) {
      const entry = activeEntries[i];
      const instance = entry.createInstance();
      if (isOwnedDisposable(entry, instance)) {
        ownedDisposables.push(instance);
      }
      instances.push(instance);
      if (records) {
        const metric = resolvedMetrics[i];
        const rarityTier =
          entry.discoveryMeta && Number.isInteger(entry.discoveryMeta.rarityTier)
            ? entry.discoveryMeta.rarityTier
            : null;
        records.push(
          Object.freeze({
            id: entry.id,
            category: entry.category,
            baseClass: entry.baseClass,
            rarityTier,
            instance,
            verifiedColors: metric.verifiedColors,
            verifiedVertices: metric.verifiedVertices,
          })
        );
      }
    }
    return { instances, records, ownedDisposables };
  } catch (err) {
    disposeOwnedList(ownedDisposables);
    throw err;
  }
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ALL_FARMLAND_RURAL_ENTRIES,
});

export function verifyFarmlandsPackContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  c10_frm_thatched_beehive_rack: Object.freeze({ mod: _p2Mod0, vs: 0.014, span: Object.freeze([82, 86, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.504, y: 0.0, z: -0.273 }), max: Object.freeze({ x: 0.504, y: 1.19, z: 0.273 }) }) }),
  c10_frm_clay_rainwater_cistern: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([96, 112, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.316, y: 0.0, z: -0.296 }), max: Object.freeze({ x: 0.316, y: 0.872, z: 0.296 }) }), kineticParts: [] }),
  c10_frm_timber_water_windmill: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([160, 176, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -4.76, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 4.76, y: 12.08, z: 4.2 }) }), kineticParts: [{"id": "windmill_four_blade_rotor", "node": "windmill_sail_rotor", "kind": "spin", "axis": [0, 0, 1], "pivot": [0.32, 8.96, 3.04], "speedRadPerSec": 0.45}, {"id": "west_lifting_waterwheel_drive", "node": "windmill_lifting_waterwheel", "kind": "spin", "axis": [1, 0, 0], "pivot": [-3.04, 2.56, -0.16], "speedRadPerSec": 0.62}, {"id": "turret_cap_weathervane_spin", "node": "windmill_cap_weathervane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0.32, 10.72, -0.16], "speedRadPerSec": 0.35}], furnishingMeta: {"category": "irrigation_windmill", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_south_mill_portal", "kind": "portal", "position": {"x": 0.32, "y": 0.16, "z": 3.04}, "approachLocal": {"position": {"x": 0.32, "y": 0.16, "z": 3.84}}, "contactLocal": {"position": {"x": 0.32, "y": 0.16, "z": 2.88}}, "exitLocal": {"position": {"x": 0.32, "y": 0.16, "z": 1.92}}, "facingDeg": 180}, {"id": "sock_sail_brake_lever", "kind": "control", "position": {"x": -0.48, "y": 3.28, "z": 1.6}, "approachLocal": {"position": {"x": -0.48, "y": 3.28, "z": 1.28}}, "contactLocal": {"position": {"x": -0.48, "y": 3.28, "z": 1.68}}, "exitLocal": {"position": {"x": -0.48, "y": 3.28, "z": 1.28}}, "facingDeg": 0}, {"id": "sock_waterwheel_sluice_valve", "kind": "control", "position": {"x": -1.76, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": -1.28, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": -1.84, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": -1.28, "y": 0.16, "z": -0.16}}, "facingDeg": 270}, {"id": "sock_millstone_workbench", "kind": "workbench", "position": {"x": -0.8, "y": 0.16, "z": 0.64}, "approachLocal": {"position": {"x": -0.8, "y": 0.16, "z": 1.12}}, "contactLocal": {"position": {"x": -0.8, "y": 0.16, "z": 0.56}}, "exitLocal": {"position": {"x": -0.8, "y": 0.16, "z": 1.12}}, "facingDeg": 180}, {"id": "sock_turret_vane_gauge", "kind": "control", "position": {"x": 0.32, "y": 3.28, "z": 0.8}, "approachLocal": {"position": {"x": 0.32, "y": 3.28, "z": 1.28}}, "contactLocal": {"position": {"x": 0.32, "y": 3.28, "z": 0.72}}, "exitLocal": {"position": {"x": 0.32, "y": 3.28, "z": 1.28}}, "facingDeg": 180}]} }),
  c10_frm_tool_thatch_shed: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([136, 108, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -4.1 }), max: Object.freeze({ x: 5.8, y: 9.9, z: 4.1 }) }), kineticParts: [{"node": "thatch_shed_tool_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [1.2, 3.1, 3.5], "amplitude": 0.14, "speed": 0.85}, {"node": "thatch_shed_hoist_hook", "mode": "rotate", "axis": [1, 0, 0], "pivot": [-0.5, 7.8, -4.2], "amplitude": 0.18, "speed": 0.62}], furnishingMeta: {"entryId": "c10_frm_tool_thatch_shed", "roomType": "farm_tool_shed", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_shed_cart_entrance", "role": "tool_shed_main_entrance", "approachLocal": {"position": {"x": -0.5, "y": 0, "z": 4.2}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": -0.5, "y": 0, "z": 3.2}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.5, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}}, {"id": "sock_repair_porch_door", "role": "tool_repair_porch_entrance", "approachLocal": {"position": {"x": 6.2, "y": 0, "z": 0.6}, "facingRad": -1.5708}, "contactLocal": {"position": {"x": 4.1, "y": 0, "z": 0.6}, "facingRad": -1.5708}, "exitLocal": {"position": {"x": 6.6, "y": 0, "z": 0.6}, "facingRad": -1.5708}}, {"id": "sock_tool_mending_bench", "role": "farm_tool_repair_station", "approachLocal": {"position": {"x": 4.8, "y": 0, "z": -0.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 4.8, "y": 0, "z": -1}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 4.8, "y": 0, "z": 0}, "facingRad": 3.141592653589793}}, {"id": "sock_tool_sign", "role": "tool_shed_sign_control", "part": "thatch_shed_tool_sign", "approachLocal": {"position": {"x": 1.2, "y": 0, "z": 4.3}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 1.2, "y": 0, "z": 3.7}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.2, "y": 0, "z": 4.7}, "facingRad": 3.141592653589793}}, {"id": "sock_hayloft_hoist", "role": "hayloft_hoist_hook_control", "part": "thatch_shed_hoist_hook", "approachLocal": {"position": {"x": -0.5, "y": 0, "z": -4.8}, "facingRad": 0}, "contactLocal": {"position": {"x": -0.5, "y": 0, "z": -4.2}, "facingRad": 0}, "exitLocal": {"position": {"x": -0.5, "y": 0, "z": -5.2}, "facingRad": 0}}]} }),
  c10_frm_birch_wattle_hurdle: Object.freeze({ mod: _p45Mod0, vs: 0.02, span: Object.freeze([96, 54, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.79, y: 0.0, z: -0.25 }), max: Object.freeze({ x: 0.79, y: 0.96, z: 0.25 }) }) }),
  c10_frm_crossed_log_corral_fence: Object.freeze({ mod: _p45Mod1, vs: 0.025, span: Object.freeze([104, 50, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0.0, z: -0.3875 }), max: Object.freeze({ x: 1.2, y: 1.15, z: 0.3875 }) }) }),
  c10_frm_latched_double_wood_gate: Object.freeze({ mod: _p45Mod2, vs: 0.03125, span: Object.freeze([88, 56, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2969, y: 0.0, z: -0.2656 }), max: Object.freeze({ x: 1.2969, y: 1.6563, z: 0.2656 }) }) }),
  c10_frm_rammed_earth_low_wall: Object.freeze({ mod: _p45Mod3, vs: 0.03, span: Object.freeze([96, 50, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -1.41, y: 0.0, z: -0.285 }), max: Object.freeze({ x: 1.41, y: 1.41, z: 0.285 }) }) }),
  c10_frm_sharpened_stake_palisade: Object.freeze({ mod: _p45Mod4, vs: 0.025, span: Object.freeze([80, 72, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8375, y: 0.0, z: -0.3875 }), max: Object.freeze({ x: 0.8375, y: 1.675, z: 0.3875 }) }) }),
  c10_frm_shepherd_cairn_marker: Object.freeze({ mod: _p45Mod5, vs: 0.022, span: Object.freeze([56, 70, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.484, y: 0.0, z: -0.407 }), max: Object.freeze({ x: 0.484, y: 1.474, z: 0.407 }) }) }),
  c10_frm_split_firewood_stack: Object.freeze({ mod: _p45Mod6, vs: 0.025, span: Object.freeze([96, 56, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.125, y: 0.0, z: -0.4625 }), max: Object.freeze({ x: 1.125, y: 1.175, z: 0.4625 }) }) }),
  c10_frm_stone_mill_grinding_deck: Object.freeze({ mod: _p45Mod7, vs: 0.03125, span: Object.freeze([68, 42, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9844, y: 0.0, z: -0.6406 }), max: Object.freeze({ x: 0.9844, y: 1.1563, z: 0.6406 }) }) }),
  c10_frm_stone_roller_thresh_yard: Object.freeze({ mod: _p45Mod8, vs: 0.03, span: Object.freeze([96, 44, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.335, y: 0.0, z: -1.335 }), max: Object.freeze({ x: 1.335, y: 1.11, z: 1.335 }) }) }),
  c10_frm_stonepost_hitching_rail: Object.freeze({ mod: _p45Mod9, vs: 0.03, span: Object.freeze([96, 56, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -1.29, y: 0.0, z: -0.345 }), max: Object.freeze({ x: 1.29, y: 1.53, z: 0.345 }) }) }),
  c10_frm_fieldside_waterjar_stand: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([56, 60, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7969, y: 0, z: -0.5156 }), max: Object.freeze({ x: 0.7969, y: 1.875, z: 0.5156 }) }) }),
  c10_frm_grain_sunning_stone_yard: Object.freeze({ mod: _p6bMod0, vs: 0.018, span: Object.freeze([124, 58, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.044, y: 0, z: -0.792 }), max: Object.freeze({ x: 1.044, y: 0.954, z: 0.792 }) }) }),
  c10_frm_creekside_wash_steps: Object.freeze({ mod: _w8aMod0, vs: 0.024, span: Object.freeze([62, 34, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -0.744, y: 0, z: -0.852 }), max: Object.freeze({ x: 0.744, y: 0.816, z: 0.852 }) }) }),
  c10_frm_domed_tall_haystack: Object.freeze({ mod: _w8aMod1, vs: 0.032, span: Object.freeze([49, 82, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.784, y: 0, z: -0.784 }), max: Object.freeze({ x: 0.784, y: 2.624, z: 0.784 }) }) }),
  c10_frm_field_stone_drain_ditch: Object.freeze({ mod: _w8aMod2, vs: 0.016, span: Object.freeze([92, 28, 102]), bounds: Object.freeze({ min: Object.freeze({ x: -0.736, y: 0, z: -0.816 }), max: Object.freeze({ x: 0.736, y: 0.448, z: 0.816 }) }) }),
  c10_frm_morningglory_bamboo_fence: Object.freeze({ mod: _w8aMod3, vs: 0.016, span: Object.freeze([104, 83, 15]), bounds: Object.freeze({ min: Object.freeze({ x: -0.832, y: 0, z: -0.12 }), max: Object.freeze({ x: 0.832, y: 1.328, z: 0.12 }) }) }),
  c10_frm_mossy_drystone_wall: Object.freeze({ mod: _w8aMod4, vs: 0.016, span: Object.freeze([107, 65, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.856, y: 0, z: -0.392 }), max: Object.freeze({ x: 0.856, y: 1.04, z: 0.392 }) }) }),
  c10_frm_scarecrow_guard_mound: Object.freeze({ mod: _w8aMod5, vs: 0.02, span: Object.freeze([57, 114, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.57, y: 0, z: -0.49 }), max: Object.freeze({ x: 0.57, y: 2.28, z: 0.49 }) }) }),
});
const _phase2Wrapped = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);
const FINAL_FARMLAND_ENTRIES = _phase2Wrapped.entries;
const activeLoads = new Set();
const inFlightLoads = new WeakMap();
let cachedMetricsIndex = null;
let packDisposeGeneration = 0;

function getVerifiedMetricsIndex() {
  if (cachedMetricsIndex) return cachedMetricsIndex;
  const built = buildVerifiedMetricsIndex(rawDescriptorMetrics, FINAL_FARMLAND_ENTRIES);
  cachedMetricsIndex = built;
  return built;
}

function loadFarmlandsPack(resourceScope = null) {
  if (resourceScope !== null && resourceScope !== undefined && typeof resourceScope !== 'object') {
    return Promise.reject(new TypeError(`[${PACK_ID}] ResourceScope must be an object, null, or undefined`));
  }
  const activeEntries = Array.isArray(this?.entries) ? this.entries : FINAL_FARMLAND_ENTRIES;
  const scopeKey = resourceScope ?? UNSCOPED_LOAD_KEY;
  let scopeMap = inFlightLoads.get(activeEntries);
  const existing = scopeMap?.get(scopeKey);
  if (existing && existing.gen === packDisposeGeneration) {
    return existing.promise;
  }

  const startGen = packDisposeGeneration;
  const scopeWasDisposed = Boolean(resourceScope?.disposed);

  const promise = Promise.resolve().then(() => {
    if (packDisposeGeneration !== startGen) {
      throw new Error(`[${PACK_ID}] Pack was disposed while loading`);
    }
    if (!scopeWasDisposed && resourceScope?.disposed) {
      throw new Error(`[${PACK_ID}] ResourceScope disposed while loading pack "${PACK_ID}"`);
    }

    const metricsById = getVerifiedMetricsIndex();
    const { instances, records, ownedDisposables } = materializeEntries(activeEntries, metricsById);

    if (packDisposeGeneration !== startGen) {
      disposeOwnedList(ownedDisposables);
      throw new Error(`[${PACK_ID}] Pack was disposed while loading`);
    }
    if (!scopeWasDisposed && resourceScope?.disposed) {
      disposeOwnedList(ownedDisposables);
      throw new Error(`[${PACK_ID}] ResourceScope disposed while loading pack "${PACK_ID}"`);
    }

    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      activeLoads.delete(dispose);
      const cancel = cancelScope;
      cancelScope = null;
      try {
        if (typeof cancel === 'function') {
          cancel();
        }
      } finally {
        disposeOwnedList(ownedDisposables);
      }
    };

    activeLoads.add(dispose);
    if (resourceScope && !resourceScope.disposed && typeof resourceScope.onDispose === 'function') {
      try {
        cancelScope = resourceScope.onDispose(() => {
          cancelScope = null;
          dispose();
        });
      } catch (err) {
        dispose();
        throw err;
      }
    }

    const frozenInstances = Object.freeze(instances);
    const frozenRecords = Object.freeze(records);
    const loadedRecord = {
      packId: PACK_ID,
      packVersion: PACK_VERSION,
      domain: PACK_DOMAIN,
      entryCount: activeEntries.length,
      entries: activeEntries,
      instances: frozenInstances,
      records: frozenRecords,
      dispose,
    };
    Object.defineProperty(loadedRecord, 'disposed', {
      enumerable: true,
      get() {
        return disposed;
      },
    });
    return Object.freeze(loadedRecord);
  });

  if (!scopeMap) {
    scopeMap = new WeakMap();
    inFlightLoads.set(activeEntries, scopeMap);
  }
  scopeMap.set(scopeKey, { promise, gen: startGen });
  const clear = () => {
    const currentMap = inFlightLoads.get(activeEntries);
    if (currentMap?.get(scopeKey)?.promise === promise) {
      currentMap.delete(scopeKey);
    }
  };
  promise.then(clear, clear);
  return promise;
}

function registerFarmlandsPackInto(registry) {
  if (!registry || typeof registry !== 'object') {
    throw new TypeError(`[${PACK_ID}] Target WorldContentRegistry instance is required`);
  }
  const activeEntries = Array.isArray(this?.entries) ? this.entries : FINAL_FARMLAND_ENTRIES;
  const targets = [];
  for (let i = 0; i < activeEntries.length; i += 1) {
    const entry = activeEntries[i];
    if (!entry || typeof entry !== 'object' || typeof entry.baseClass !== 'string') {
      throw new TypeError(`[${PACK_ID}] Invalid asset entry baseClass at index ${i}`);
    }
    const target = hasOwn(REGISTRY_TARGETS_BY_BASE_CLASS, entry.baseClass)
      ? REGISTRY_TARGETS_BY_BASE_CLASS[entry.baseClass]
      : null;
    if (!target) {
      throw new TypeError(`[${PACK_ID}] Unsupported baseClass "${entry.baseClass}"`);
    }
    if (typeof registry[target.method] !== 'function') {
      throw new TypeError(`[${PACK_ID}] Target WorldContentRegistry must expose ${target.method}()`);
    }
    targets.push(target);
  }

  const { instances, ownedDisposables } = materializeEntries(activeEntries, null);
  const rollback = [];
  try {
    for (let i = 0; i < activeEntries.length; i += 1) {
      const target = targets[i];
      const inst = instances[i];
      const map = registry[target.mapKey];
      const key = inst && typeof inst.id === 'string' ? inst.id : activeEntries[i].id;
      if (map instanceof Map) {
        rollback.push({ map, key, hadPrev: map.has(key), prev: map.get(key) });
      }
      registry[target.method](inst);
    }
    return instances.length;
  } catch (err) {
    for (let i = rollback.length - 1; i >= 0; i -= 1) {
      const step = rollback[i];
      try {
        if (step.hadPrev) step.map.set(step.key, step.prev);
        else step.map.delete(step.key);
      } catch (_rollbackErr) {
        // Preserve original registration failure.
      }
    }
    disposeOwnedList(ownedDisposables);
    throw err;
  }
}

function disposeFarmlandsPack() {
  packDisposeGeneration += 1;
  for (const stop of Array.from(activeLoads)) {
    try {
      stop();
    } catch (_err) {
      // Continue releasing remaining load records.
    }
  }
  if (typeof _phase2Wrapped.dispose === 'function') {
    _phase2Wrapped.dispose();
  }
}

export const pack = Object.freeze({
  ..._phase2Wrapped,
  entries: FINAL_FARMLAND_ENTRIES,
  load: loadFarmlandsPack,
  registerInto: registerFarmlandsPackInto,
  dispose: disposeFarmlandsPack,
});

export default pack;
