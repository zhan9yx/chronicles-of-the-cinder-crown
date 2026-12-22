/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/index.js
 * Wave 8 Round C9 Subagent 4 Asset Pack: `pack_c9_rare_encounter_clue_sites`
 *
 * Exports 36 diegetic, immediately eye-catching wilderness rare-encounter clue sites
 * across 6 anomaly themes (`domain: 'biomes'`, ID prefix `c9_clu_`), upgraded 36/36
 * to V3 Mastercraft via Part 1 + Part 2.
 *
 * Strictly enforces:
 * - 4-level relative imports to PolymorphicBaseClasses.js and validators.js only.
 * - Top-level `i18nKey` & `i18nLoreKey` (`pack.c9.biomes.<id>.name` / `.lore`).
 * - Complete `discoveryMeta` on all 36 entries passing `validateAssetDiscoveryMeta`
 *   with 0 forbidden core-adjudicated fields (`provenanceEligible: false`,
 *   `blueprintEligible: false`, `companionEligible: false`).
 * - 2 to 3 concrete `interactionSockets` per clue site.
 * - Single-draw-call greedy micro-voxel sculptures (`distinctColors >= 12`,
 *   `bounds.min.y === 0`, 6-BFS `0` floating voxels, `usesSmoothPrimitives: false`).
 */

import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C9_CLUE_CATALOG_SPECS } from './clueCatalogSpecs.js';
import { CLUE_RECIPE_MAP } from './clueSculptRecipes.js';
import {
  CLUE_PALETTE,
  CLUE_PROP_VOXEL_M,
  CLUE_SHARED_MATERIAL_KEYS,
  CLUE_WONDER_VOXEL_M,
  buildClueVisualHandle,
  sampleClueElevationDelta,
  stampClueSiteOntoPainter,
} from './clueVoxelMesher.js';
import { upgradeCluePart1Entry } from './mastercraftPart1.js';
import { upgradeCluePart2Entry } from './mastercraftPart2.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_triple_locked_iron_chest.js';
import * as _p3Mod0 from './p3a_red_cord_sealed_well.js';
import * as _p3Mod1 from './p3a_submerged_bronze_sluice.js';
import * as _p3Mod2 from './p3a_warm_unattended_hearth.js';
import * as _p6aMod0 from './p6a_c9_clu_arrow_riddled_signpost.js';
import * as _p6aMod1 from './p6a_c9_clu_crystallized_cliff_hive.js';
import * as _p6aMod2 from './p6a_c9_clu_dry_riverbed_trapdoor.js';
import * as _p6aMod3 from './p6a_c9_clu_letter_tube_old_post.js';
import * as _p6aMod4 from './p6a_c9_clu_salt_crusted_totem_pile.js';
import * as _p6aMod5 from './p6a_c9_clu_star_engraved_stone_dial.js';
import * as _p6aMod6 from './p6a_c9_clu_steaming_unhatched_egg.js';
import * as _p6aMod7 from './p6a_c9_clu_twin_shadow_sundial.js';
import * as _p6aMod8 from './p6a_c9_clu_unrusted_stone_blade.js';
import * as _p6aMod9 from './p6a_c9_clu_violet_fume_rock_seam.js';
import * as _p6fMod0 from './p6f_c9_clu_wind_self_playing_harp.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c9_clu_bell_hung_withered_altar.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c9_clu_blue_fungus_bone_mound.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c9_clu_century_fragrant_orchard.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c9_clu_chained_vine_vault_door.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c9_clu_claw_charred_great_trunk.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c9_clu_cliff_recessed_lift_cage.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c9_clu_faceless_moss_statues.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c9_clu_glowing_fissure_stele.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c9_clu_half_exposed_gear_shaft.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c9_clu_lodestone_hover_array.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c9_clu_overturned_gilded_coach.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c9_clu_painted_bone_cave_arch.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c9_clu_severed_bridge_satchel.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c9_clu_snapped_banner_camp.js';
import * as _w7bS2Mod14 from './standalone/w7_wonder_c9_clu_snuffed_stone_lanterns.js';
import * as _w7bS2Mod15 from './standalone/w7_wonder_c9_clu_star_chart_ruined_tower.js';
import * as _w7bS2Mod16 from './standalone/w7_wonder_c9_clu_translucent_serpent_slough.js';
import * as _w7bS2Mod17 from './standalone/w7_wonder_c9_clu_upflow_frost_fount.js';
import * as _w7bS2Mod18 from './standalone/w7_wonder_c9_clu_vitrified_lightning_pit.js';
import * as _w8aMod0 from './standalone/w8_atomic_c9_clu_boiling_alchemy_cauldron.js';
import * as _w8aMod1 from './standalone/w8_atomic_c9_clu_gold_plume_crag_eyrie.js';
const PACK_ID = 'pack_c9_rare_encounter_clue_sites';
const EXPECTED_DECLARED_DRAW_CALLS = 1;
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_BOUNDS_EPSILON = 1e-6;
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

function getMeasuredClueMetrics(spec, expectedVoxelSize) {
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
  if (measured.declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
    );
  }
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    const expMin = axis === 'y' ? 0 : spec.bounds.min[axis];
    const expMax = spec.bounds.max[axis];
    if (
      Math.abs(measured.bounds.min[axis] - expMin) > DESCRIPTOR_METRICS_BOUNDS_EPSILON ||
      Math.abs(measured.bounds.max[axis] - expMax) > DESCRIPTOR_METRICS_BOUNDS_EPSILON
    ) {
      throw new Error(
        `descriptorMetrics.json bounds mismatch for "${spec.id}" on axis "${axis}"`
      );
    }
  }
  return measured;
}

export const C9_CLUE_POLITY_IDS = Object.freeze([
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

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeSocketTransform(socketId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round2(x), y: round2(y), z: round2(z) }),
    rotation: IDENTITY_QUAT,
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildClueInteractionSockets(spec, bounds) {
  const halfX = Math.max(0.5, bounds.max.x);
  const halfZ = Math.max(0.5, bounds.max.z);
  return Object.freeze(
    spec.socketActions.map((act) => {
      const dirX = Number(act.dx) || 0;
      const dirZ = Number(act.dz) || 1;
      const contactX = dirX * halfX * 0.85;
      const contactZ = dirZ * halfZ * 0.85;
      const approachX = dirX * (halfX + 0.6);
      const approachZ = dirZ * (halfZ + 0.6);
      const exitX = dirX * (halfX + 0.85);
      const exitZ = dirZ * (halfZ + 0.85);

      return Object.freeze({
        id: `${spec.id}_sock_${act.suffix}`,
        entityId: spec.id,
        floorId: 0,
        actionId: act.actionId,
        labelZh: act.labelZh,
        approachLocal: makeSocketTransform(`${act.suffix}_approach`, approachX, 0, approachZ),
        contactLocal: makeSocketTransform(`${act.suffix}_contact`, contactX, 0, contactZ),
        exitLocal: makeSocketTransform(`${act.suffix}_exit`, exitX, 0, exitZ),
        actorAnchor: 'feet',
        approachRadius: 1.4,
        facingTolerance: 0.75,
        alignDuration: 0.25,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      });
    })
  );
}

function buildClueColliders(spec, bounds) {
  const plinthTop = round2(Math.max(0.24, bounds.max.y * 0.22));
  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_plinth`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'clue_plinth',
      bounds: Object.freeze({
        min: Object.freeze({
          x: round2(bounds.min.x * 0.9),
          y: 0,
          z: round2(bounds.min.z * 0.9),
        }),
        max: Object.freeze({
          x: round2(bounds.max.x * 0.9),
          y: plinthTop,
          z: round2(bounds.max.z * 0.9),
        }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_core`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'clue_core',
      bounds: Object.freeze({
        min: Object.freeze({
          x: round2(bounds.min.x * 0.62),
          y: plinthTop,
          z: round2(bounds.min.z * 0.62),
        }),
        max: Object.freeze({
          x: round2(bounds.max.x * 0.62),
          y: round2(bounds.max.y * 0.92),
          z: round2(bounds.max.z * 0.62),
        }),
      }),
    }),
  ]);
}

function makeIconRecipe(entityId, isWonder) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${entityId}`,
    azimuthDeg: isWonder ? 38 : 35,
    elevationDeg: isWonder ? 28 : 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: CLUE_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: CLUE_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: CLUE_SHARED_MATERIAL_KEYS,
  });
}

function createClueSiteEntry(spec, idx) {
  const recipeFn = CLUE_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c9_rare_encounter_clue_sites] Missing sculpt recipe for "${spec.id}"`);
  }

  const isWonder = spec.category === 'biome_wonder';
  const voxelSizeMeters = isWonder ? CLUE_WONDER_VOXEL_M : CLUE_PROP_VOXEL_M;
  const measured = getMeasuredClueMetrics(spec, voxelSizeMeters);
  const catBudget = ASSET_BUDGETS[spec.category];

  const i18nKey = `pack.c9.biomes.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.biomes.${spec.id}.lore`;

  const bounds = measured.bounds;

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.id,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    climateTags: Object.freeze([...spec.climateTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    sourceEventTags: Object.freeze([...spec.sourceEventTags]),
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const interactionSockets = buildClueInteractionSockets(spec, bounds);
  const colliders = buildClueColliders(spec, bounds);
  const iconRecipe = makeIconRecipe(spec.id, isWonder);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: catBudget.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: catBudget.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: catBudget.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: CLUE_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'biomes',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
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
      let instance;
      if (spec.baseClass === 'BiomeAndLandformBase') {
        const seedBias = (idx + 1) * 0.37;
        instance = new BiomeAndLandformBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          biomeKey: spec.id,
          topTurfPalette: [CLUE_PALETTE.turfDeep, CLUE_PALETTE.turfMid, CLUE_PALETTE.mossBright],
          subSoilPalette: [CLUE_PALETTE.soilDark, CLUE_PALETTE.mudRut],
          cliffStrataPalette: [
            CLUE_PALETTE.basaltDark,
            CLUE_PALETTE.slateGrey,
            CLUE_PALETTE.graniteMid,
          ],
          sampleElevationFn: (wx, wz) => sampleClueElevationDelta(wx, wz, seedBias),
          stampWonderFn: (painter, wx, wy, wz, variantSeed) =>
            stampClueSiteOntoPainter(recipeFn, painter, wx, wy, wz, variantSeed),
        });
      } else {
        instance = new IsekaiRelicAndGuildArtifactBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          artifactCategory: 'unidentified_relic',
          requiredGuildPlateRank: spec.rarityTier >= 4 ? 'C' : 'D',
          appraisalDifficultyDc: 10 + spec.rarityTier * 2,
          requiresTrueSightEye: false,
          unidentifiedMask: {
            maskedNameZh: spec.maskedNameZh || spec.name,
            maskedLoreZh: '远远便能望见反常痕迹的荒野现场，走近细查可拼出完整来龙去脉。',
            apparentRarity: 'uncommon',
            disguisedStats: { clueTier: spec.rarityTier },
            suspiciousAuraHintZh: '现场留有清晰可辨的反常物证与近期活动痕迹',
          },
          revealedTrueState: {
            trueNameZh: spec.name,
            trueLoreZh: spec.lore,
            alignmentAspect: 'ancient_golden_kingdom',
            trueRarity: spec.rarityTier >= 4 ? 'epic' : 'rare',
            trueStats: { clueTier: spec.rarityTier, socketCount: interactionSockets.length },
            passivePowers: spec.socketActions.map((s) => s.actionId),
            otherworldInscriptionZh: '细察物证，自见端倪',
          },
        });
      }
      instance.discoveryMeta = discoveryMeta;
      instance.interactionSockets = interactionSockets;
      return instance;
    },
    buildVisual(ctx = {}) {
      return buildClueVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

export const C9_RARE_CLUE_ENTRIES = Object.freeze(
  C9_CLUE_CATALOG_SPECS.map((spec, idx) =>
    upgradeCluePart2Entry(
      upgradeCluePart1Entry(createClueSiteEntry(spec, idx), spec, buildClueInteractionSockets),
      spec,
      buildClueInteractionSockets
    )
  )
);

if (DESCRIPTOR_METRICS_BY_ID.size !== C9_RARE_CLUE_ENTRIES.length) {
  const knownIds = new Set(C9_RARE_CLUE_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${C9_RARE_CLUE_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

let _loadScopeSeq = 0;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'biomes',
  polityIds: C9_CLUE_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'BiomeAndLandformBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: C9_RARE_CLUE_ENTRIES,

  async load(scope = null) {
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(
      C9_RARE_CLUE_ENTRIES.map((entry) => entry.createInstance())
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
      domain: 'biomes',
      entries: C9_RARE_CLUE_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c9_clu_triple_locked_iron_chest: Object.freeze({ mod: _p2Mod0, vs: 0.012, span: Object.freeze([72, 48, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.378, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.378, y: 0.528, z: 0.24 }) }) }),
  c9_clu_red_cord_sealed_well: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([112, 120, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -0.432, y: 0.0, z: -0.432 }), max: Object.freeze({ x: 0.432, y: 0.912, z: 0.432 }) }) }),
  c9_clu_submerged_bronze_sluice: Object.freeze({ mod: _p3Mod1, vs: 0.035, span: Object.freeze([132, 82, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -2.24, y: 0.0, z: -1.96 }), max: Object.freeze({ x: 2.24, y: 2.73, z: 1.96 }) }) }),
  c9_clu_warm_unattended_hearth: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([120, 80, 106]), bounds: Object.freeze({ min: Object.freeze({ x: -0.444, y: 0.0, z: -0.388 }), max: Object.freeze({ x: 0.444, y: 0.6, z: 0.388 }) }), kineticParts: [] }),
  c9_clu_arrow_riddled_signpost: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([56, 84, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.75, y: 0, z: -0.5938 }), max: Object.freeze({ x: 0.75, y: 2.5313, z: 0.5938 }) }) }),
  c9_clu_crystallized_cliff_hive: Object.freeze({ mod: _p6aMod1, vs: 0.03125, span: Object.freeze([64, 84, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7344, y: 0, z: -0.5469 }), max: Object.freeze({ x: 0.7344, y: 2.5625, z: 0.5469 }) }) }),
  c9_clu_dry_riverbed_trapdoor: Object.freeze({ mod: _p6aMod2, vs: 0.025, span: Object.freeze([64, 30, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7375, y: 0, z: -0.7375 }), max: Object.freeze({ x: 0.7375, y: 0.55, z: 0.7375 }) }) }),
  c9_clu_letter_tube_old_post: Object.freeze({ mod: _p6aMod3, vs: 0.02, span: Object.freeze([54, 88, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.42, y: 0, z: -0.3 }), max: Object.freeze({ x: 0.42, y: 1.76, z: 0.3 }) }) }),
  c9_clu_salt_crusted_totem_pile: Object.freeze({ mod: _p6aMod4, vs: 0.03125, span: Object.freeze([56, 74, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.625, y: 0, z: -0.5156 }), max: Object.freeze({ x: 0.625, y: 2.2188, z: 0.5156 }) }) }),
  c9_clu_star_engraved_stone_dial: Object.freeze({ mod: _p6aMod5, vs: 0.025, span: Object.freeze([56, 54, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6125, y: 0, z: -0.6125 }), max: Object.freeze({ x: 0.6125, y: 1.325, z: 0.6125 }) }) }),
  c9_clu_steaming_unhatched_egg: Object.freeze({ mod: _p6aMod6, vs: 0.03125, span: Object.freeze([60, 56, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7344, y: 0, z: -0.7344 }), max: Object.freeze({ x: 0.7344, y: 1.5313, z: 0.7344 }) }) }),
  c9_clu_twin_shadow_sundial: Object.freeze({ mod: _p6aMod7, vs: 0.025, span: Object.freeze([104, 116, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1125, y: 0, z: -1.1125 }), max: Object.freeze({ x: 1.1125, y: 2.875, z: 1.1125 }) }) }),
  c9_clu_unrusted_stone_blade: Object.freeze({ mod: _p6aMod8, vs: 0.02, span: Object.freeze([56, 76, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0, z: -0.43 }), max: Object.freeze({ x: 0.45, y: 1.5, z: 0.43 }) }) }),
  c9_clu_violet_fume_rock_seam: Object.freeze({ mod: _p6aMod9, vs: 0.025, span: Object.freeze([112, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0, z: -1.0625 }), max: Object.freeze({ x: 1.2, y: 2.125, z: 1.0625 }) }) }),
  c9_clu_wind_self_playing_harp: Object.freeze({ mod: _p6fMod0, vs: 0.015, span: Object.freeze([65, 124, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4275, y: 0, z: -0.2025 }), max: Object.freeze({ x: 0.4275, y: 1.86, z: 0.2025 }) }) }),
  c9_clu_bell_hung_withered_altar: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([117, 141, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -2.925, y: 0, z: -3 }), max: Object.freeze({ x: 2.925, y: 7.05, z: 3 }) }) }),
  c9_clu_blue_fungus_bone_mound: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([133, 76, 121]), bounds: Object.freeze({ min: Object.freeze({ x: -3.325, y: 0, z: -3.025 }), max: Object.freeze({ x: 3.325, y: 3.8, z: 3.025 }) }) }),
  c9_clu_century_fragrant_orchard: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([106, 107, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.65, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.65, y: 5.35, z: 2.625 }) }) }),
  c9_clu_chained_vine_vault_door: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([76, 75, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -1.9, y: 0, z: -1.375 }), max: Object.freeze({ x: 1.9, y: 3.75, z: 1.375 }) }) }),
  c9_clu_claw_charred_great_trunk: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([69, 68, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -1.725, y: 0, z: -1.725 }), max: Object.freeze({ x: 1.725, y: 3.4, z: 1.725 }) }) }),
  c9_clu_cliff_recessed_lift_cage: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([68, 100, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -1.7, y: 0, z: -1.5 }), max: Object.freeze({ x: 1.7, y: 5, z: 1.5 }) }) }),
  c9_clu_faceless_moss_statues: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([79, 53, 79]), bounds: Object.freeze({ min: Object.freeze({ x: -1.975, y: 0, z: -1.975 }), max: Object.freeze({ x: 1.975, y: 2.65, z: 1.975 }) }) }),
  c9_clu_glowing_fissure_stele: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([86, 105, 83]), bounds: Object.freeze({ min: Object.freeze({ x: -2.15, y: 0, z: -2.075 }), max: Object.freeze({ x: 2.15, y: 5.25, z: 2.075 }) }) }),
  c9_clu_half_exposed_gear_shaft: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([96, 85, 95]), bounds: Object.freeze({ min: Object.freeze({ x: -2.4, y: 0, z: -2.375 }), max: Object.freeze({ x: 2.4, y: 4.25, z: 2.375 }) }) }),
  c9_clu_lodestone_hover_array: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([81, 67, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -2.025, y: 0, z: -2.025 }), max: Object.freeze({ x: 2.025, y: 3.35, z: 2.025 }) }) }),
  c9_clu_overturned_gilded_coach: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([92, 42, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -2.3, y: 0, z: -2.3 }), max: Object.freeze({ x: 2.3, y: 2.1, z: 2.3 }) }) }),
  c9_clu_painted_bone_cave_arch: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([103, 78, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.575, y: 3.9, z: 2.625 }) }) }),
  c9_clu_severed_bridge_satchel: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([105, 53, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.625, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.625, y: 2.65, z: 2.625 }) }) }),
  c9_clu_snapped_banner_camp: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([127, 61, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -3.175, y: 0, z: -3.1 }), max: Object.freeze({ x: 3.175, y: 3.05, z: 3.1 }) }) }),
  c9_clu_snuffed_stone_lanterns: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([105, 87, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.625, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.625, y: 4.35, z: 2.625 }) }) }),
  c9_clu_star_chart_ruined_tower: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([53, 72, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -1.325, y: 0, z: -1.5 }), max: Object.freeze({ x: 1.325, y: 3.6, z: 1.5 }) }) }),
  c9_clu_translucent_serpent_slough: Object.freeze({ mod: _w7bS2Mod16, vs: 0.05, span: Object.freeze([85, 38, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -2.125, y: 0, z: -1.625 }), max: Object.freeze({ x: 2.125, y: 1.9, z: 1.625 }) }) }),
  c9_clu_upflow_frost_fount: Object.freeze({ mod: _w7bS2Mod17, vs: 0.05, span: Object.freeze([83, 49, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -2.075, y: 0, z: -2.05 }), max: Object.freeze({ x: 2.075, y: 2.45, z: 2.05 }) }) }),
  c9_clu_vitrified_lightning_pit: Object.freeze({ mod: _w7bS2Mod18, vs: 0.05, span: Object.freeze([100, 77, 102]), bounds: Object.freeze({ min: Object.freeze({ x: -2.5, y: 0, z: -2.55 }), max: Object.freeze({ x: 2.5, y: 3.85, z: 2.55 }) }) }),
  c9_clu_boiling_alchemy_cauldron: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([79, 73, 79]), bounds: Object.freeze({ min: Object.freeze({ x: -0.79, y: 0, z: -0.79 }), max: Object.freeze({ x: 0.79, y: 1.46, z: 0.79 }) }) }),
  c9_clu_gold_plume_crag_eyrie: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([78, 76, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0, z: -0.73 }), max: Object.freeze({ x: 0.78, y: 1.52, z: 0.73 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
