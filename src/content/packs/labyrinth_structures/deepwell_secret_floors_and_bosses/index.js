/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/index.js
 * Wave 8 Track C Round C9 Subagent 9 Isolated Polymorphic Asset Pack:
 * pack_c9_deepwell_secret_floors_and_bosses (28 Deepwell hidden floor shortcuts &
 * lost enclave dwellings + 12 secret mutated ecology monsters + 12 1:1 breakable
 * rare part relic drops = 52 high-value subterranean discovery entries).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  SubterraneanSparseEnclaveBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  buildC9DeepwellAssetVisual,
  upgradePart1DeepwellEntry,
  upgradePart2DeepwellEntry,
  upgradePart3DeepwellEntry,
} from './secretFloorVoxelEngine.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import {
  BREAKABLE_MONSTER_RELIC_SPECS,
  SECRET_MUTATED_MONSTER_SPECS,
} from './secretMonsterAndRelicSpecs.js';
import {
  LOST_ENCLAVE_DWELLING_SPECS,
  SECRET_SHORTCUT_SPECS,
} from './secretStructureSpecs.js';
import { upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la38AbyssEchoOrganChapel from './la38_abyss_echo_organ_chapel.js';
import * as la38AlchemistHermeticCellar from './la38_alchemist_hermetic_cellar.js';
import * as la38BlindSmithForgehut from './la38_blind_smith_forgehut.js';
import * as la38CliffwallCantileverLodge from './la38_cliffwall_cantilever_lodge.js';
import * as la38DarkriverSkiffWharfhouse from './la38_darkriver_skiff_wharfhouse.js';
import * as la38ExpeditionMemorialCamp from './la38_expedition_memorial_camp.js';
import * as la38GeodeScriptoriumVault from './la38_geode_scriptorium_vault.js';
import * as la38GlowspringRestPavilion from './la38_glowspring_rest_pavilion.js';
import * as la38LostMinerStonehut from './la38_lost_miner_stonehut.js';
import * as la38MyconidGroveBazaar from './la38_myconid_grove_bazaar.js';
import * as la39SanctumBronzeVaulthouse from './la39_sanctum_bronze_vaulthouse.js';
import * as la39SubterraneanMossConservatory from './la39_subterranean_moss_conservatory.js';
import * as la39ThermalSteamDryingshed from './la39_thermal_steam_dryingshed.js';
import * as la39WardenRefugeSanctum from './la39_warden_refuge_sanctum.js';
import * as la39BiolumeMossStair from './la39_biolume_moss_stair.js';
import * as la39DeepVentLadderShaft from './la39_deep_vent_ladder_shaft.js';
import * as la39EchoResonanceSealPillar from './la39_echo_resonance_seal_pillar.js';
import * as la39FissureGlimmerDoor from './la39_fissure_glimmer_door.js';
import * as la39InvertedSpireSpan from './la39_inverted_spire_span.js';
import * as la39PrecursorWayfinderStele from './la39_precursor_wayfinder_stele.js';
import * as la40RunicPivotStonewall from './la40_runic_pivot_stonewall.js';
import * as la40StalactiteCurtainArch from './la40_stalactite_curtain_arch.js';
import * as la40StarRefractionPlinth from './la40_star_refraction_plinth.js';
import * as at208DwsStrBronzeHydroHatch from './at2_08_dws_str_bronze_hydro_hatch.js';
import * as at209DwsStrMinecartSwitchTurnout from './at2_09_dws_str_minecart_switch_turnout.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod1 from './hm_04_counterweight_secret_lift.js';
import * as _wtHmMod2 from './wt_03_darkriver_siphon_sluice.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_ancient_stalactite_tortoise.js';
import * as _p2Mod1 from './b6_p2_biolume_spore_crab.js';
import * as _p2Mod2 from './b6_p2_blind_echo_giantbat.js';
import * as _p2Mod3 from './b6_p2_cinder_twinhead_hound.js';
import * as _p2Mod4 from './b6_p2_darkriver_lure_wyrm.js';
import * as _p2Mod5 from './b6_p2_frostmarrow_ice_pangolin.js';
import * as _p2Mod6 from './b6_p2_magma_amethyst_lizard.js';
import * as _p2Mod7 from './b6_p2_starhusk_refraction_mantis.js';
import * as _p2Mod8 from './b6_p2_thunder_magstorm_ray.js';
import * as _p2Mod9 from './b6_p2_umbral_scythe_spider.js';
import * as _p2Mod10 from './b6_p2_verdigris_ironeater_golem.js';
import * as _p3Mod0 from './p3f_mirror_prism_beetle.js';
import * as _p3Mod1 from './p3a_str_broken_chain_zipline_well.js';
import * as _p45Mod0 from './p4s2_alchemist_hermetic_cellar.js';
import * as _p45Mod1 from './p4s2_blind_smith_forgehut.js';
import * as _p45Mod2 from './p4s2_darkriver_skiff_wharfhouse.js';
import * as _p45Mod3 from './p4s2_expedition_memorial_camp.js';
import * as _p45Mod4 from './p4s2_glowspring_rest_pavilion.js';
import * as _p45Mod5 from './p4s2_lost_miner_stonehut.js';
import * as _p45Mod6 from './p4s2_myconid_grove_bazaar.js';
import * as _p45Mod7 from './p4s2_sanctum_bronze_vaulthouse.js';
import * as _p45Mod8 from './p4s2_subterranean_moss_conservatory.js';
import * as _p45Mod9 from './p4s2_thermal_steam_dryingshed.js';
import * as _p45Mod10 from './p4s2_warden_refuge_sanctum.js';
import * as _p45Mod11 from './p5r_amethyst_magma_spine.js';
import * as _p45Mod12 from './p5r_cinder_hound_flamefang.js';
import * as _p45Mod13 from './p5r_frostmarrow_quill_scale.js';
import * as _p45Mod14 from './p5r_giantbat_echo_earbone.js';
import * as _p45Mod15 from './p5r_ironeater_lodestone_core.js';
import * as _p45Mod16 from './p5r_lure_wyrm_angler_core.js';
import * as _p45Mod17 from './p5r_magstorm_ray_voltbone.js';
import * as _p45Mod18 from './p5r_prism_refraction_shell.js';
import * as _p45Mod19 from './p5r_spore_crab_lumen_claw.js';
import * as _p45Mod20 from './p5r_stalactite_tortoise_shell.js';
import * as _p45Mod21 from './p5r_starhusk_mantis_blade.js';
import * as _p45Mod22 from './p4s2_biolume_moss_stair.js';
import * as _p45Mod23 from './p4s2_bronze_hydro_hatch.js';
import * as _p45Mod24 from './p4s2_counterweight_secret_lift.js';
import * as _p45Mod25 from './p4s2_darkriver_siphon_sluice.js';
import * as _p45Mod26 from './p4s2_deep_vent_ladder_shaft.js';
import * as _p45Mod27 from './p4s2_echo_resonance_seal_pillar.js';
import * as _p45Mod28 from './p4s2_fissure_glimmer_door.js';
import * as _p45Mod29 from './p4s2_inverted_spire_span.js';
import * as _p45Mod30 from './p4s2_minecart_switch_turnout.js';
import * as _p45Mod31 from './p4s2_precursor_wayfinder_stele.js';
import * as _p45Mod32 from './p4s2_runic_pivot_stonewall.js';
import * as _p45Mod33 from './p4s2_stalactite_curtain_arch.js';
import * as _p45Mod34 from './p4s2_star_refraction_plinth.js';
import * as _p4bMod0 from './p4b_enc_abyss_echo_organ_chapel.js';
import * as _p4bMod1 from './p4b_enc_cliffwall_cantilever_lodge.js';
import * as _p4bMod2 from './p4b_enc_geode_scriptorium_vault.js';

export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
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
  'LabyrinthInhabitedStructureBase',
  'SubterraneanSparseEnclaveBase',
  'IsekaiMonsterEcologyArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ENCLAVE_BUILDING_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -2.75, y: -2.5, z: -2.25 }),
  max: Object.freeze({ x: 2.75, y: 5, z: 2.25 }),
});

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

function assertExactMetricsKeys(obj, allowedKeys, label) {
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    if (!allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
  }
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

function buildDescriptorBoundsIndex(doc) {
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
  const boundsById = new Map();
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
    if (boundsById.has(id)) {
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
    const metricKeys = Object.getOwnPropertyNames(metrics);
    for (let j = 0; j < metricKeys.length; j += 1) {
      if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(metricKeys[j])) {
        throw new TypeError(`Forbidden key "${rowPath}.metrics.${metricKeys[j]}" in ${PACK_ID} descriptorMetrics.json`);
      }
    }
    const rawBounds = readOwnMetricsData(metrics, 'bounds', `${rowPath}.metrics.bounds`);
    if (!isPlainMetricsObject(rawBounds)) {
      throw new TypeError(`Invalid bounds for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    assertExactMetricsKeys(rawBounds, DESCRIPTOR_METRICS_BOUNDS_KEYS, `${rowPath}.metrics.bounds`);
    const min = freezeMeasuredVec3(readOwnMetricsData(rawBounds, 'min', `${rowPath}.metrics.bounds.min`), `${rowPath}.metrics.bounds.min`);
    const max = freezeMeasuredVec3(readOwnMetricsData(rawBounds, 'max', `${rowPath}.metrics.bounds.max`), `${rowPath}.metrics.bounds.max`);
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (min[axis] > max[axis]) {
        throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
      }
    }
    boundsById.set(id, Object.freeze({ min, max }));
  }
  return boundsById;
}

const DESCRIPTOR_BOUNDS_BY_ID = buildDescriptorBoundsIndex(DESCRIPTOR_METRICS);

function getMeasuredDeepwellBounds(entryId) {
  const bounds = DESCRIPTOR_BOUNDS_BY_ID.get(entryId);
  if (!bounds) {
    throw new Error(`Missing descriptorMetrics.json row for "${entryId}" in ${PACK_ID}`);
  }
  return bounds;
}

function buildDiscoveryMeta({
  id,
  rarityTier,
  provenanceEligible,
  rewardCategory,
  familyId,
  polityId,
  i18nKey,
  i18nLoreKey,
}) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: Boolean(provenanceEligible),
    rewardCategory,
    familyId,
    variantId: id,
    appearanceSignature: `sig_${id}_c9`,
    biomeTags: Object.freeze(['deepwell_secret_stratum', 'subterranean_enclave']),
    cultureTags: Object.freeze([polityId]),
    sourceEventTags: Object.freeze(['deepwell_hidden_floor']),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function makeIconRecipe(assetId) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: 38,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[1]]),
  });
}

function makeBudget(category, declaredPrimitives, declaredVertices, voxelSizeMeters) {
  const cap = ASSET_BUDGETS[category];
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function createStructureRuntimeInstance(spec, iconRecipeId) {
  if (spec.baseClass === 'SubterraneanSparseEnclaveBase') {
    return new SubterraneanSparseEnclaveBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipeId,
      subterraneanFactionId: spec.subterraneanFactionId,
      causalInfrastructureType: 'underground_river_wharf',
      minEnclaveSpacingM: 295,
      coverageDensityRatioVsSurface: 0.21,
      targetStratumIndices: [3, 4, 5, 6],
    });
  }
  return new LabyrinthInhabitedStructureBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    icon: iconRecipeId,
    voxelSize: spec.voxelSizeMeters || 0.11,
    stories: 1,
    foundationSkirtDepthM: spec.assetGroup === 'enclave_building' ? 2.42 : 2.5,
    footprintWidthM: 5.5,
    footprintDepthM: 4.5,
    wallHeightM: 3.5,
    compatibleStrata: [3, 4, 5, 6],
  });
}

function materializeStructureEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const isBuilding = spec.category === 'building';
  const voxelSizeMeters = spec.voxelSizeMeters || (spec.assetGroup === 'enclave_building' ? 0.11 : 0.1);
  const bounds = getMeasuredDeepwellBounds(spec.id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: isBuilding ? 'deepwell_enclave_dwelling' : 'deepwell_secret_shortcut',
      bounds,
    }),
  ]);

  const budget = makeBudget(
    spec.category,
    isBuilding ? 260 : 48,
    isBuilding ? 16000 : 1800,
    voxelSizeMeters
  );
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: spec.provenanceEligible,
    rewardCategory: 'life_masterwork',
    familyId: spec.assetGroup === 'enclave_building' ? 'fam_c9_lost_enclave' : 'fam_c9_secret_shortcut',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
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
      const inst = createStructureRuntimeInstance(spec, iconRecipe.recipeId);
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual({ ...spec, voxelSizeMeters }, ctx);
    },
  };

  if (isBuilding) {
    descriptor.allowSubmergedBelowZero = true;
    descriptor.buildingMeta = Object.freeze({
      buildingRole: 'deepwell_lost_enclave_shelter',
      polityId: spec.polityId,
      stories: 1,
      foundationSkirtDepthM: spec.assetGroup === 'enclave_building' ? 2.42 : 2.5,
      prosperityStatesSupported: Object.freeze([
        'ruined',
        'weathered',
        'flourishing',
        'prosperous',
      ]),
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      floors: Object.freeze([
        Object.freeze({
          id: `${spec.id}_floor_0`,
          kind: 'floor',
          floorId: 0,
          minX: -2.0,
          maxX: 2.0,
          minZ: -1.5,
          maxZ: 1.5,
          y: 0,
          walkable: true,
          materialTag: 'deepwell_flagstone',
        }),
      ]),
      colliders,
      portals: Object.freeze([
        Object.freeze({
          id: `${spec.id}_portal_front`,
          kind: 'doorway',
          fromFloorId: 0,
          toFloorId: 0,
          position: Object.freeze({ x: 0, y: 0, z: 2.0 }),
          clearWidthM: 2.0,
          clearHeightM: 2.5,
          bidirectional: true,
        }),
      ]),
      zeroFloatingVoxelsVerified: true,
    });
  }

  return Object.freeze(descriptor);
}

function materializeMonsterEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const bounds = getMeasuredDeepwellBounds(spec.id);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_body`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_secret_monster',
      bounds,
    }),
  ]);

  const budget = makeBudget('creature', 152, 7800, spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    plainNamingVerified: true,
    pairedBreakablePartId: spec.pairedRelicId,
    secretFloorRange: Object.freeze([...spec.secretFloorRange]),
  });

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: 'fam_c9_deepwell_mutant_fauna',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    polityId: spec.polityId,
    pairedRelicId: spec.pairedRelicId,
    creatureMeta,
    discoveryMeta,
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
      const inst = new IsekaiMonsterEcologyArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        primaryStratumIndex: spec.primaryStratumIndex,
        dietCategory: spec.dietCategory,
        magicStoneTier: spec.magicStoneTier,
        culinaryAnatomyParts: [
          {
            partId: spec.pairedRelicId,
            nameZh: '深井魔物稀有部位',
            ingredientId: spec.pairedRelicId,
            anatomicalRegion: 'dorsal',
          },
        ],
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.pairedRelicId = spec.pairedRelicId;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual(
        { ...spec, category: 'creature', assetGroup: 'secret_monster' },
        ctx
      );
    },
  });
}

function materializeBreakableRelicEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const bounds = getMeasuredDeepwellBounds(spec.id);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_trophy`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_breakable_relic',
      bounds,
    }),
  ]);

  const budget = makeBudget('relic', 68, 2800, spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: spec.rewardCategory,
    familyId: 'fam_c9_deepwell_breakable_trophy',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const breakablePartMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    sourceMonsterId: spec.sourceMonsterId,
    breakablePartMeta,
    discoveryMeta,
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
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.rarityTier >= 4 ? 'B' : 'C',
        appraisalDifficultyDc: 14,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'rare',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity: spec.rarityTier >= 4 ? 'very_rare' : 'rare',
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.breakablePartMeta = breakablePartMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual(
        { ...spec, category: 'relic', assetGroup: 'breakable_relic' },
        ctx
      );
    },
  });
}


const C9Secret_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C9Secret_LA_VS = 1 / 16;
const C9Secret_r5 = (n) => +n.toFixed(5);

function finalizeLaC9SecretHandle(handle, mod, defaultVs = C9Secret_LA_VS, defaultGrade = 14) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = C9Secret_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C9Secret_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C9Secret_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C9Secret_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C9Secret_r5(bb.min.y + targetMinY);
          bb.max.y = C9Secret_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C9Secret_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laC9SecretSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? C9Secret_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: C9Secret_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaC9SecretHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaC9SecretSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? C9Secret_LA_VS;
  const minY = C9Secret_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => C9Secret_r5(n * voxelM));
  const halfW = C9Secret_r5(w * 0.5);
  const halfD = C9Secret_r5(d * 0.5);
  const maxY = C9Secret_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = C9Secret_r5(Math.min(maxY, 5.8));
  const doorHalf = C9Secret_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: C9Secret_r5(x0), y: C9Secret_r5(y0), z: C9Secret_r5(z0) }),
          max: Object.freeze({ x: C9Secret_r5(x1), y: C9Secret_r5(y1), z: C9Secret_r5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: C9Secret_r5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: C9Secret_r5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: C9Secret_r5(-halfW + wallT), maxX: C9Secret_r5(halfW - wallT), minZ: C9Secret_r5(-halfD + wallT), maxZ: C9Secret_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: C9Secret_r5(-halfW + wallT), y: minY, z: C9Secret_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: C9Secret_r5(halfW - wallT), y: 0, z: C9Secret_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: C9Secret_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function upgradeLaC9SecretEntry(entry, cfg) {
  const sp = buildLaC9SecretSpatial(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    bounds: sp.bounds,
    colliders: sp.colliders,
    ...(sp.buildingMeta ? { buildingMeta: sp.buildingMeta } : {}),
    ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
    allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
    ...sp.extra,
  });
}

const LA_C9_SECRET_SPECS = Object.freeze({
  c9_dws_enc_abyss_echo_organ_chapel: laC9SecretSpec(la38AbyssEchoOrganChapel, [153, 231, 189]),
  c9_dws_enc_alchemist_hermetic_cellar: laC9SecretSpec(la38AlchemistHermeticCellar, [159, 158, 150]),
  c9_dws_enc_blind_smith_forgehut: laC9SecretSpec(la38BlindSmithForgehut, [177, 168, 139]),
  c9_dws_enc_cliffwall_cantilever_lodge: laC9SecretSpec(la38CliffwallCantileverLodge, [171, 193, 162]),
  c9_dws_enc_darkriver_skiff_wharfhouse: laC9SecretSpec(la38DarkriverSkiffWharfhouse, [167, 143, 168]),
  c9_dws_enc_expedition_memorial_camp: laC9SecretSpec(la38ExpeditionMemorialCamp, [185, 150, 138]),
  c9_dws_enc_geode_scriptorium_vault: laC9SecretSpec(la38GeodeScriptoriumVault, [155, 209, 161]),
  c9_dws_enc_glowspring_rest_pavilion: laC9SecretSpec(la38GlowspringRestPavilion, [161, 155, 167]),
  c9_dws_enc_lost_miner_stonehut: laC9SecretSpec(la38LostMinerStonehut, [164, 150, 162]),
  c9_dws_enc_myconid_grove_bazaar: laC9SecretSpec(la38MyconidGroveBazaar, [163, 166, 163]),
  c9_dws_enc_sanctum_bronze_vaulthouse: laC9SecretSpec(la39SanctumBronzeVaulthouse, [167, 183, 152]),
  c9_dws_enc_subterranean_moss_conservatory: laC9SecretSpec(la39SubterraneanMossConservatory, [163, 151, 153]),
  c9_dws_enc_thermal_steam_dryingshed: laC9SecretSpec(la39ThermalSteamDryingshed, [178, 165, 141]),
  c9_dws_enc_warden_refuge_sanctum: laC9SecretSpec(la39WardenRefugeSanctum, [162, 215, 163]),
  c9_dws_str_biolume_moss_stair: laC9SecretSpec(la39BiolumeMossStair, [149, 134, 185]),
  c9_dws_str_deep_vent_ladder_shaft: laC9SecretSpec(la39DeepVentLadderShaft, [133, 207, 145]),
  c9_dws_str_echo_resonance_seal_pillar: laC9SecretSpec(la39EchoResonanceSealPillar, [161, 183, 173]),
  c9_dws_str_fissure_glimmer_door: laC9SecretSpec(la39FissureGlimmerDoor, [177, 139, 117]),
  c9_dws_str_inverted_spire_span: laC9SecretSpec(la39InvertedSpireSpan, [197, 196, 125]),
  c9_dws_str_precursor_wayfinder_stele: laC9SecretSpec(la39PrecursorWayfinderStele, [173, 176, 173]),
  c9_dws_str_runic_pivot_stonewall: laC9SecretSpec(la40RunicPivotStonewall, [165, 145, 160]),
  c9_dws_str_stalactite_curtain_arch: laC9SecretSpec(la40StalactiteCurtainArch, [177, 173, 133]),
  c9_dws_str_star_refraction_plinth: laC9SecretSpec(la40StarRefractionPlinth, [173, 185, 173]),
});

function atC9SecretSpec(mod, span) {
  const vs = mod?.spec?.voxelSizeMeters ?? 0.025;
  const spec = mod?.spec?.voxelSizeMeters == null ? Object.freeze({ ...(mod?.spec || {}), voxelSizeMeters: vs }) : mod.spec;
  return Object.freeze({
    isAt: true,
    vs,
    span: Object.freeze(span),
    spec,
    furnishingMeta: mod.furnishingMeta,
    atomicSpec: mod.atomicSpec,
    build: (id = mod.entryId, ctx = {}) => {
      const h = finalizeLaC9SecretHandle(mod.build(id, ctx), mod, vs, 0);
      if (h) {
        if (!h.furnishingMeta && mod.furnishingMeta) h.furnishingMeta = mod.furnishingMeta;
        if (!h.atomicSpec && mod.atomicSpec) h.atomicSpec = mod.atomicSpec;
      }
      return h;
    },
  });
}

function upgradeAtC9SecretEntry(entry, cfg) {
  const [w, h, d] = cfg.span.map((n) => C9Secret_r5(n * cfg.vs));
  const halfW = C9Secret_r5(w * 0.5);
  const halfD = C9Secret_r5(d * 0.5);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: h, z: halfD }),
  });
  const baseCol = entry.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1, tag: 'deepwell_secret_shortcut' };
  const colliders = Object.freeze([
    Object.freeze({
      ...baseCol,
      id: `${entry.id}_at_solid`,
      isTrigger: false,
      bounds,
    }),
  ]);
  const baseBm = entry.buildingMeta;
  const buildingMeta = baseBm
    ? Object.freeze({
        ...baseBm,
        stories: 1,
        foundationSkirtDepthM: 0,
        floors: Object.freeze([
          Object.freeze({
            ...(baseBm.floors?.[0] || { id: `${entry.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
            minX: -halfW,
            maxX: halfW,
            minZ: -halfD,
            maxZ: halfD,
            y: 0,
          }),
        ]),
        colliders,
        portals: Object.freeze(
          (baseBm.portals || []).map((p, idx) =>
            idx === 0
              ? Object.freeze({
                  ...p,
                  position: Object.freeze({ x: 0, y: 0, z: halfD }),
                })
              : p
          )
        ),
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;
  const furnishingMeta = Object.freeze({
    ...(cfg.furnishingMeta || {}),
    colliders,
    heightM: h,
  });
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    allowSubmergedBelowZero: false,
    bounds,
    colliders,
    ...(buildingMeta ? { buildingMeta } : {}),
    furnishingMeta,
    atomicSpec: cfg.atomicSpec,
    spec: cfg.spec,
    ...(cfg.spec?.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const AT_C9_SECRET_SPECS = Object.freeze({
  c9_dws_str_bronze_hydro_hatch: atC9SecretSpec(at208DwsStrBronzeHydroHatch, [81, 54, 79]),
  c9_dws_str_minecart_switch_turnout: atC9SecretSpec(at209DwsStrMinecartSwitchTurnout, [110, 74, 102]),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c9_dws_str_counterweight_secret_lift: Object.freeze({ mod: _wtHmMod1, vs: 0.04, span: Object.freeze([104, 137, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -2.08, y: 0, z: -1.76 }), max: Object.freeze({ x: 2.08, y: 5.48, z: 1.76 }) }) }),
  c9_dws_str_darkriver_siphon_sluice: Object.freeze({ mod: _wtHmMod2, vs: 0.035, span: Object.freeze([120, 100, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -2.1, y: 0, z: -2.17 }), max: Object.freeze({ x: 2.1, y: 3.5, z: 2.17 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "darkriver_siphon_canal_pool", outlineXZ: Object.freeze([Object.freeze([-0.84, -2.1]), Object.freeze([0.84, -2.1]), Object.freeze([0.84, 2.1]), Object.freeze([-0.84, 2.1])]), bottomY: 0.28, levelY: 0.77, rimY: 1.05, waveM: 0.016 })]), flows: Object.freeze([Object.freeze({ id: "west_siphon_discharge_cascade", kind: "cascade", source: Object.freeze([-0.82, 1.205, 1.26]), receiver: "darkriver_siphon_canal_pool", landingXZ: Object.freeze([-0.7, 1.26]), widthM: 0.28, spanXZ: Object.freeze([0, 1]) }), Object.freeze({ id: "east_siphon_discharge_cascade", kind: "cascade", source: Object.freeze([0.82, 1.205, 1.26]), receiver: "darkriver_siphon_canal_pool", landingXZ: Object.freeze([0.7, 1.26]), widthM: 0.28, spanXZ: Object.freeze([0, 1]) })]) }) }),
});

export const SECRET_SHORTCUT_ENTRIES = Object.freeze(
  SECRET_SHORTCUT_SPECS.map((spec) => {
    const raw = materializeStructureEntry(spec);
    const laCfg = LA_C9_SECRET_SPECS[spec.id];
    if (laCfg) return upgradeLaC9SecretEntry(raw, laCfg);
    const atCfg = AT_C9_SECRET_SPECS[spec.id];
    if (atCfg) return upgradeAtC9SecretEntry(raw, atCfg);
    const wtHmCfg = _WT_HM_DELEGATES[spec.id];
    if (wtHmCfg) return _upgradeWtHmEntry(raw, wtHmCfg);
    return upgradePart3DeepwellEntry(upgradePart1DeepwellEntry(raw));
  })
);

export const LOST_ENCLAVE_DWELLING_ENTRIES = Object.freeze(
  LOST_ENCLAVE_DWELLING_SPECS.map((spec) => {
    const raw = materializeStructureEntry(spec);
    const laCfg = LA_C9_SECRET_SPECS[spec.id];
    if (laCfg) return upgradeLaC9SecretEntry(raw, laCfg);
    return upgradePart2DeepwellEntry(upgradePart1DeepwellEntry(raw));
  })
);

export const SECRET_STRUCTURE_ENTRIES = Object.freeze([
  ...SECRET_SHORTCUT_ENTRIES,
  ...LOST_ENCLAVE_DWELLING_ENTRIES,
]);

export const SECRET_MONSTER_ENTRIES = Object.freeze(
  SECRET_MUTATED_MONSTER_SPECS.map((spec) => upgradePart3DeepwellEntry(materializeMonsterEntry(spec)))
);

export const BREAKABLE_RELIC_ENTRIES = Object.freeze(
  BREAKABLE_MONSTER_RELIC_SPECS.map((spec) =>
    upgradePart3DeepwellEntry(upgradePart2DeepwellEntry(materializeBreakableRelicEntry(spec)))
  )
);

export const entries = Object.freeze([
  ...SECRET_STRUCTURE_ENTRIES,
  ...SECRET_MONSTER_ENTRIES,
  ...BREAKABLE_RELIC_ENTRIES,
]);

if (DESCRIPTOR_BOUNDS_BY_ID.size !== entries.length) {
  const knownIds = new Set(entries.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_BOUNDS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${entries.length}, got ${DESCRIPTOR_BOUNDS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope = null) {
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (stop) stop();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      const cancel = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
      if (typeof cancel === 'function') {
        cancelScope = cancel;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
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
  c9_dws_mon_ancient_stalactite_tortoise: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.752, y: 0.0, z: -1.296 }), max: Object.freeze({ x: 0.752, y: 1.92, z: 1.296 }) }) }),
  c9_dws_mon_biolume_spore_crab: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.083, y: 0.0, z: -1.14 }), max: Object.freeze({ x: 1.083, y: 1.292, z: 1.14 }) }) }),
  c9_dws_mon_blind_echo_giantbat: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.8625, y: 0.0, z: -0.9125 }), max: Object.freeze({ x: 1.8625, y: 1.775, z: 0.9125 }) }) }),
  c9_dws_mon_cinder_twinhead_hound: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.576, y: 0.0, z: -1.476 }), max: Object.freeze({ x: 0.576, y: 1.548, z: 1.476 }) }) }),
  c9_dws_mon_darkriver_lure_wyrm: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.658, y: 0.0, z: -2.212 }), max: Object.freeze({ x: 0.658, y: 1.176, z: 2.212 }) }) }),
  c9_dws_mon_frostmarrow_ice_pangolin: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.558, y: 0.0, z: -2.106 }), max: Object.freeze({ x: 0.558, y: 1.26, z: 2.106 }) }) }),
  c9_dws_mon_magma_amethyst_lizard: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.602, y: 0.0, z: -2.058 }), max: Object.freeze({ x: 0.602, y: 1.344, z: 2.058 }) }) }),
  c9_dws_mon_starhusk_refraction_mantis: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0.0, z: -1.44 }), max: Object.freeze({ x: 1.04, y: 2.368, z: 1.44 }) }) }),
  c9_dws_mon_thunder_magstorm_ray: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -1.353, y: 0.0, z: -1.419 }), max: Object.freeze({ x: 1.353, y: 0.968, z: 1.419 }) }) }),
  c9_dws_mon_umbral_scythe_spider: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.062, y: 0.0, z: -1.512 }), max: Object.freeze({ x: 1.062, y: 0.828, z: 1.512 }) }) }),
  c9_dws_mon_verdigris_ironeater_golem: Object.freeze({ mod: _p2Mod10, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.91, y: 0.0, z: -0.672 }), max: Object.freeze({ x: 0.91, y: 1.932, z: 0.672 }) }) }),
  c9_dws_mon_mirror_prism_beetle: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.018, bounds: Object.freeze({ min: Object.freeze({ x: -0.603, y: 0.0, z: -0.684 }), max: Object.freeze({ x: 0.603, y: 0.666, z: 0.684 }) }) }),
  c9_dws_str_broken_chain_zipline_well: Object.freeze({ mod: _p3Mod1, vs: 0.035, span: Object.freeze([116, 112, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -1.96, y: 0.0, z: -2.24 }), max: Object.freeze({ x: 1.96, y: 3.78, z: 2.24 }) }), kineticParts: [] }),
  c9_dws_enc_alchemist_hermetic_cellar: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([122, 86, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.1, y: 8.6, z: 4.2 }) }) }),
  c9_dws_enc_blind_smith_forgehut: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([148, 112, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.24, y: 0.0, z: -4.24 }), max: Object.freeze({ x: 5.24, y: 8.24, z: 4.24 }) }) }),
  c9_dws_enc_darkriver_skiff_wharfhouse: Object.freeze({ mod: _p45Mod2, vs: 0.1, span: Object.freeze([120, 82, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -5.05 }), max: Object.freeze({ x: 5.6, y: 7.7, z: 5.05 }) }) }),
  c9_dws_enc_expedition_memorial_camp: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([136, 96, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.84, y: 0.0, z: -3.88 }), max: Object.freeze({ x: 4.84, y: 6.8, z: 3.88 }) }) }),
  c9_dws_enc_glowspring_rest_pavilion: Object.freeze({ mod: _p45Mod4, vs: 0.08, span: Object.freeze([144, 136, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -4.64, y: 0.0, z: -4.64 }), max: Object.freeze({ x: 4.64, y: 8.4, z: 4.64 }) }) }),
  c9_dws_enc_lost_miner_stonehut: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([132, 96, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.68, y: 0.0, z: -3.88 }), max: Object.freeze({ x: 4.68, y: 6.8, z: 3.88 }) }) }),
  c9_dws_enc_myconid_grove_bazaar: Object.freeze({ mod: _p45Mod6, vs: 0.1, span: Object.freeze([112, 104, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.6, y: 0.0, z: -4.6 }), max: Object.freeze({ x: 4.6, y: 9.4, z: 4.6 }) }) }),
  c9_dws_enc_sanctum_bronze_vaulthouse: Object.freeze({ mod: _p45Mod7, vs: 0.1, span: Object.freeze([120, 98, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 5.6, y: 9.5, z: 5.0 }) }) }),
  c9_dws_enc_subterranean_moss_conservatory: Object.freeze({ mod: _p45Mod8, vs: 0.1, span: Object.freeze([124, 86, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.2, y: 8.6, z: 4.2 }) }) }),
  c9_dws_enc_thermal_steam_dryingshed: Object.freeze({ mod: _p45Mod9, vs: 0.08, span: Object.freeze([148, 108, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 5.16, y: 7.76, z: 4.16 }) }) }),
  c9_dws_enc_warden_refuge_sanctum: Object.freeze({ mod: _p45Mod10, vs: 0.08, span: Object.freeze([156, 168, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.12, y: 10.16, z: 4.48 }) }) }),
  c9_dws_rel_amethyst_magma_spine: Object.freeze({ mod: _p45Mod11, vs: 0.008, span: Object.freeze([76, 56, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.236, y: 0.0, z: -0.136 }), max: Object.freeze({ x: 0.236, y: 0.408, z: 0.136 }) }) }),
  c9_dws_rel_cinder_hound_flamefang: Object.freeze({ mod: _p45Mod12, vs: 0.007812, span: Object.freeze([60, 60, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1523, y: 0.0, z: -0.082 }), max: Object.freeze({ x: 0.1523, y: 0.4375, z: 0.082 }) }) }),
  c9_dws_rel_frostmarrow_quill_scale: Object.freeze({ mod: _p45Mod13, vs: 0.0125, span: Object.freeze([56, 56, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2562, y: 0.0, z: -0.2438 }), max: Object.freeze({ x: 0.2563, y: 0.575, z: 0.2438 }) }) }),
  c9_dws_rel_giantbat_echo_earbone: Object.freeze({ mod: _p45Mod14, vs: 0.008, span: Object.freeze([68, 76, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.248, y: 0.0, z: -0.116 }), max: Object.freeze({ x: 0.248, y: 0.584, z: 0.116 }) }) }),
  c9_dws_rel_ironeater_lodestone_core: Object.freeze({ mod: _p45Mod15, vs: 0.007812, span: Object.freeze([54, 54, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0.0, z: -0.125 }), max: Object.freeze({ x: 0.125, y: 0.3281, z: 0.125 }) }) }),
  c9_dws_rel_lure_wyrm_angler_core: Object.freeze({ mod: _p45Mod16, vs: 0.0125, span: Object.freeze([56, 64, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2125, y: 0.0, z: -0.2062 }), max: Object.freeze({ x: 0.2125, y: 0.675, z: 0.2062 }) }) }),
  c9_dws_rel_magstorm_ray_voltbone: Object.freeze({ mod: _p45Mod17, vs: 0.008, span: Object.freeze([76, 52, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3, y: 0.0, z: -0.192 }), max: Object.freeze({ x: 0.3, y: 0.344, z: 0.192 }) }) }),
  c9_dws_rel_prism_refraction_shell: Object.freeze({ mod: _p45Mod18, vs: 0.008, span: Object.freeze([68, 68, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.188, y: 0.0, z: -0.124 }), max: Object.freeze({ x: 0.188, y: 0.528, z: 0.124 }) }) }),
  c9_dws_rel_spore_crab_lumen_claw: Object.freeze({ mod: _p45Mod19, vs: 0.007812, span: Object.freeze([62, 54, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2109, y: 0.0, z: -0.0938 }), max: Object.freeze({ x: 0.2109, y: 0.3672, z: 0.0938 }) }) }),
  c9_dws_rel_stalactite_tortoise_shell: Object.freeze({ mod: _p45Mod20, vs: 0.008, span: Object.freeze([68, 56, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.22, y: 0.0, z: -0.244 }), max: Object.freeze({ x: 0.22, y: 0.416, z: 0.244 }) }) }),
  c9_dws_rel_starhusk_mantis_blade: Object.freeze({ mod: _p45Mod21, vs: 0.007812, span: Object.freeze([64, 58, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2148, y: 0.0, z: -0.082 }), max: Object.freeze({ x: 0.2148, y: 0.3828, z: 0.082 }) }) }),
  c9_dws_str_biolume_moss_stair: Object.freeze({ mod: _p45Mod22, vs: 0.08, span: Object.freeze([128, 108, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -4.36, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 4.36, y: 7.92, z: 5.0 }) }) }),
  c9_dws_str_bronze_hydro_hatch: Object.freeze({ mod: _p45Mod23, vs: 0.1, span: Object.freeze([112, 78, 102]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.7 }), max: Object.freeze({ x: 5.2, y: 7.2, z: 4.7 }) }) }),
  c9_dws_str_counterweight_secret_lift: Object.freeze({ mod: _p45Mod24, vs: 0.1, span: Object.freeze([112, 94, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8, y: 0.0, z: -3.8 }), max: Object.freeze({ x: 4.8, y: 9.4, z: 3.8 }) }) }),
  c9_dws_str_darkriver_siphon_sluice: Object.freeze({ mod: _p45Mod25, vs: 0.08, span: Object.freeze([140, 104, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -4.44, y: 0.0, z: -4.52 }), max: Object.freeze({ x: 4.44, y: 6.32, z: 4.52 }) }) }),
  c9_dws_str_deep_vent_ladder_shaft: Object.freeze({ mod: _p45Mod26, vs: 0.08, span: Object.freeze([128, 118, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -4.52, y: 0.0, z: -4.52 }), max: Object.freeze({ x: 4.52, y: 9.2, z: 4.52 }) }) }),
  c9_dws_str_echo_resonance_seal_pillar: Object.freeze({ mod: _p45Mod27, vs: 0.1, span: Object.freeze([104, 110, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.2, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 4.2, y: 10.7, z: 4.2 }) }) }),
  c9_dws_str_fissure_glimmer_door: Object.freeze({ mod: _p45Mod28, vs: 0.1, span: Object.freeze([120, 88, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 5.6, y: 8.5, z: 4.8 }) }) }),
  c9_dws_str_inverted_spire_span: Object.freeze({ mod: _p45Mod29, vs: 0.1, span: Object.freeze([134, 96, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -5.9, y: 0.0, z: -3.8 }), max: Object.freeze({ x: 5.9, y: 9.6, z: 3.8 }) }) }),
  c9_dws_str_minecart_switch_turnout: Object.freeze({ mod: _p45Mod30, vs: 0.08, span: Object.freeze([128, 104, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -4.84, y: 0.0, z: -4.76 }), max: Object.freeze({ x: 4.84, y: 6.88, z: 4.76 }) }) }),
  c9_dws_str_precursor_wayfinder_stele: Object.freeze({ mod: _p45Mod31, vs: 0.08, span: Object.freeze([140, 112, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -4.68, y: 0.0, z: -4.68 }), max: Object.freeze({ x: 4.68, y: 7.84, z: 4.68 }) }) }),
  c9_dws_str_runic_pivot_stonewall: Object.freeze({ mod: _p45Mod32, vs: 0.08, span: Object.freeze([152, 124, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -4.96, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 4.96, y: 6.64, z: 4.16 }) }) }),
  c9_dws_str_stalactite_curtain_arch: Object.freeze({ mod: _p45Mod33, vs: 0.1, span: Object.freeze([112, 102, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.6, y: 0.0, z: -3.8 }), max: Object.freeze({ x: 4.6, y: 9.2, z: 3.8 }) }) }),
  c9_dws_str_star_refraction_plinth: Object.freeze({ mod: _p45Mod34, vs: 0.1, span: Object.freeze([112, 98, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -5.2 }), max: Object.freeze({ x: 5.2, y: 9.5, z: 5.2 }) }) }),
  c9_dws_enc_abyss_echo_organ_chapel: Object.freeze({ mod: _p4bMod0, vs: 0.0625, span: Object.freeze([180, 236, 216]), bounds: Object.freeze({ min: Object.freeze({ x: -4.7813, y: -0.875, z: -5.9063 }), max: Object.freeze({ x: 4.7813, y: 13.5625, z: 5.9063 }) }) }),
  c9_dws_enc_cliffwall_cantilever_lodge: Object.freeze({ mod: _p4bMod1, vs: 0.0625, span: Object.freeze([200, 200, 192]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3125, y: 0, z: -5.1875 }), max: Object.freeze({ x: 5.3125, y: 11.625, z: 5.1875 }) }) }),
  c9_dws_enc_geode_scriptorium_vault: Object.freeze({ mod: _p4bMod2, vs: 0.0625, span: Object.freeze([188, 212, 188]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8438, y: -0.875, z: -5.0313 }), max: Object.freeze({ x: 4.8438, y: 12.1875, z: 5.0313 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
