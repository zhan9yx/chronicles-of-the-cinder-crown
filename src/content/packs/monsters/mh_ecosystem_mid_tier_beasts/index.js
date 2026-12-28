/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/index.js
 * Wave 8 Track C Round C11 Subagent 6 Isolated Polymorphic Asset Pack:
 * pack_c11_mh_ecosystem_mid_tier_beasts (32 original mid-tier ecosystem hunting beasts
 * across 8 biomes + 8 field tracking traces/nests + 8 carveable monster part relics
 * = 48 grounded micro-voxel assets, upgraded 48/48 to V3 Mastercraft via Part 1 + Part 2).
 *
 * Strict 4-level relative imports only; zero middle-dots, zero emoji, zero dynamic import().
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  BiomeAndLandformBase,
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  EIGHT_ECOSYSTEM_BIOMES,
  MID_TIER_HUNTING_BEAST_SPECS,
} from './midTierBeastSpecs.js';
import {
  SHARED_C11_BEAST_MATERIAL_KEYS,
  buildC11MidTierAssetVisual,
} from './midTierBeastVoxelEngine.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import {
  MID_TIER_CARVED_PART_SPECS,
  MID_TIER_FIELD_TRACK_SPECS,
} from './midTierTrackAndPartSpecs.js';
import { upgradeMidTierBeastPart1Entry } from './mastercraftPart1.js';
import { upgradeMidTierBeastPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_ashthroat_firejet_salamander.js';
import * as _p2Mod1 from './b6_p2_biolume_venomsilk_spider.js';
import * as _p2Mod2 from './b6_p2_blind_hookclaw_olm.js';
import * as _p2Mod3 from './b6_p2_chillcrest_white_ape.js';
import * as _p2Mod4 from './b6_p2_coral_thornback_turtle.js';
import * as _p2Mod5 from './b6_p2_crimsonmane_crag_lion.js';
import * as _p2Mod6 from './b6_p2_crystalback_burrow_beetle.js';
import * as _p2Mod7 from './b6_p2_frostfang_tundra_wolf.js';
import * as _p2Mod8 from './b6_p2_goldscale_rattle_python.js';
import * as _p2Mod9 from './b6_p2_ironmane_splitwood_boar.js';
import * as _p2Mod10 from './b6_p2_ironplume_strike_eagle.js';
import * as _p2Mod11 from './b6_p2_lodestone_rockplate_beast.js';
import * as _p2Mod12 from './b6_p2_magmashell_rollrock_beast.js';
import * as _p2Mod13 from './b6_p2_miasma_bonespike_newt.js';
import * as _p2Mod14 from './b6_p2_mistwood_mimic_mantis.js';
import * as _p2Mod15 from './b6_p2_mossback_maul_bear.js';
import * as _p2Mod16 from './b6_p2_mudarmor_gator_tortoise.js';
import * as _p2Mod17 from './b6_p2_obsidian_bonecrush_hound.js';
import * as _p2Mod18 from './b6_p2_redrock_ramhorn_drake.js';
import * as _p2Mod19 from './b6_p2_rimeplate_boulder_armadillo.js';
import * as _p2Mod20 from './b6_p2_saltcrust_waterjet_beast.js';
import * as _p2Mod21 from './b6_p2_sanddive_sickle_scorpion.js';
import * as _p2Mod22 from './b6_p2_sawclaw_reef_giantcrab.js';
import * as _p2Mod23 from './b6_p2_snowpeak_hooktalon_vulture.js';
import * as _p2Mod24 from './b6_p2_sulfur_twinhorn_bull.js';
import * as _p2Mod25 from './b6_p2_thermgale_wingsand_ray.js';
import * as _p2Mod26 from './b6_p2_thunderhoof_gallop_beast.js';
import * as _p2Mod27 from './b6_p2_twintail_gale_weasel.js';
import * as _p2Mod28 from './b6_p2_venomsac_bellow_toad.js';
import * as _p2Mod29 from './b6_p2_venomthorn_crest_lizard.js';
import * as _p2Mod30 from './b6_p2_voltfin_tiger_landshark.js';
import * as _p2Mod31 from './b6_p2_windblade_horned_drake.js';
import * as _p45Mod0 from './p5r_mhb_prt_boulder_armadillo_rimeshell.js';
import * as _p45Mod1 from './p5r_mhb_prt_burrow_beetle_amethystback.js';
import * as _p45Mod2 from './p5r_mhb_prt_firejet_lizard_flamesac.js';
import * as _p45Mod3 from './p5r_mhb_prt_gallop_beast_thunderhorn.js';
import * as _p45Mod4 from './p5r_mhb_prt_maul_bear_padhide.js';
import * as _p45Mod5 from './p5r_mhb_prt_mimic_mantis_jadeblade.js';
import * as _p45Mod6 from './p5r_mhb_prt_ramhorn_drake_redhorn.js';
import * as _p45Mod7 from './p5r_mhb_prt_sawclaw_crab_pincerplate.js';
import * as _p6fMod0 from './p6f_c11_mhb_trk_crest_lizard_molthusk.js';
import * as _p6fMod1 from './p6f_c11_mhb_trk_splitwood_boar_mudtracks.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c11_mhb_trk_reef_crab_shellmiddens.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c11_mhb_trk_rollrock_slag_roost.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c11_mhb_trk_sickle_scorpion_funnelpit.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c11_mhb_trk_strike_eagle_cliffeyrie.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c11_mhb_trk_tundra_wolf_iceboneden.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c11_mhb_trk_venomsilk_cocoon_hollow.js';
export {
  EIGHT_ECOSYSTEM_BIOMES,
  MID_TIER_HUNTING_BEAST_SPECS,
  MID_TIER_FIELD_TRACK_SPECS,
  MID_TIER_CARVED_PART_SPECS,
};

export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'monsters';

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
  'IsekaiMonsterEcologyArchetypeBase',
  'BiomeAndLandformBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const CANONICAL_MID_TIER_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'attack',
  'enrage',
  'part_break_stagger',
  'defeat',
]);

const EXPECTED_DECLARED_DRAW_CALLS = 2;
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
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

function assertCleanMetricsArray(arr, label) {
  if (Object.getOwnPropertySymbols(arr).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(arr);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (key === 'length') continue;
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const idx = Number(key);
    if (!Number.isInteger(idx) || idx < 0 || idx >= arr.length || String(idx) !== key) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(arr, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}[${key}]" is forbidden in ${PACK_ID} descriptorMetrics.json`);
    }
  }
  for (let i = 0; i < arr.length; i += 1) {
    readOwnMetricsData(arr, String(i), `${label}[${i}]`);
  }
}

function assertCleanMetricsTree(value, label, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return;
  if (seen.has(value)) {
    throw new TypeError(`Circular reference is forbidden in "${label}" of ${PACK_ID} descriptorMetrics.json`);
  }
  seen.add(value);
  if (Array.isArray(value)) {
    assertCleanMetricsArray(value, label);
    for (let i = 0; i < value.length; i += 1) {
      assertCleanMetricsTree(value[i], `${label}[${i}]`, seen);
    }
    return;
  }
  if (!isPlainMetricsObject(value)) {
    throw new TypeError(`Invalid non-plain object "${label}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(value, null, label);
  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    assertCleanMetricsTree(value[key], `${label}.${key}`, seen);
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
  assertCleanMetricsArray(rows, '$.rows');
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
    assertCleanMetricsTree(metrics, `${rowPath}.metrics`);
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

function getMeasuredMidTierMetrics(spec, expectedPrimitives, expectedVertices) {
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
  if (measured.declaredVertices !== expectedVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${expectedVertices}`
    );
  }
  if (measured.declaredPrimitives !== expectedPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${expectedPrimitives}`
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
  return Math.round(n * 10000) / 10000;
}

function makeSocketTransform(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function makeIconRecipe(id, azimuthDeg = 36, elevationDeg = 26) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C11_BEAST_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C11_BEAST_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C11_BEAST_MATERIAL_KEYS[1]]),
  });
}

function makeColliders(id, bounds, tag, layerMask = 4) {
  return Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ ...bounds.min }),
        max: Object.freeze({ ...bounds.max }),
      }),
    }),
  ]);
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
    sharedMaterialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function buildDiscoveryMeta({
  id,
  rarityTier,
  provenanceEligible,
  rewardCategory,
  familyId,
  ecosystemBiome,
  climateTags,
  polityId,
  i18nKey,
  i18nLoreKey,
}) {
  const meta = {
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: Boolean(provenanceEligible),
    familyId,
    variantId: id,
    appearanceSignature: `sig_${id}_c11`,
    biomeTags: Object.freeze([ecosystemBiome]),
    climateTags: Object.freeze([...climateTags]),
    cultureTags: Object.freeze([polityId]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  };
  if (rewardCategory) {
    meta.rewardCategory = rewardCategory;
  }
  return Object.freeze(meta);
}

function materializeMidTierBeastEntry(spec) {
  const i18nKey = `pack.c11.monsters.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.monsters.${spec.id}.lore`;
  const declaredPrimitives = 148;
  const declaredVertices = 7200;
  const measured = getMeasuredMidTierMetrics(spec, declaredPrimitives, declaredVertices);
  const bounds = measured.bounds;
  const colliders = makeColliders(spec.id, bounds, 'mid_tier_beast_hitbox', 4);
  const iconRecipe = makeIconRecipe(spec.id, 38, 25);
  const budget = makeBudget('creature', declaredPrimitives, declaredVertices, spec.voxelSizeMeters);

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: Object.freeze([
      makeSocketTransform('head', 'head', 0, bounds.max.y * 0.76, bounds.max.z * 0.65),
      makeSocketTransform('chest', 'chest', 0, bounds.max.y * 0.5, 0),
    ]),
    colliders,
    plainNamingVerified: true,
    animateStates: CANONICAL_MID_TIER_ANIMATE_STATES,
  });

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: `fam_c11_${spec.ecosystemBiome}_beast`,
    ecosystemBiome: spec.ecosystemBiome,
    climateTags: spec.climateTags,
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
    ecosystemBiome: spec.ecosystemBiome,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    creatureMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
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
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        rigCategory: spec.rigCategory,
        voxelSize: spec.voxelSizeMeters,
        primaryStratumIndex: spec.primaryStratumIndex,
        dietCategory: spec.dietCategory,
        trophicTier: spec.trophicTier,
        circadianHabit: spec.circadianHabit,
        magicStoneTier: spec.magicStoneTier,
        ecologicalWeaknesses: [
          {
            id: `${spec.id}_part_counter`,
            mechanismType: 'mid_tier_part_break_counter',
            triggerTags: [spec.weaknessTag],
            requiredToolOrElement: spec.weaknessTag,
            damageMultiplier: 1.5,
            preservesIntactIngredients: true,
            effectSummaryZh: spec.lore,
          },
        ],
        culinaryAnatomyParts: [
          {
            partId: `${spec.id}_carve_material`,
            nameZh: spec.name,
            ingredientId: `${spec.id}_carve_material`,
            anatomicalRegion: 'dorsal',
            baseYield: 1,
            maxYield: 2,
            minDissectionDc: 12,
          },
        ],
        buildRigFn(materials) {
          return buildC11MidTierAssetVisual(
            { ...spec, category: 'creature' },
            { sharedMaterials: materials || undefined }
          );
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.ecosystemBiome = spec.ecosystemBiome;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC11MidTierAssetVisual({ ...spec, category: 'creature' }, ctx);
    },
  });
}

function materializeFieldTrackEntry(spec) {
  const i18nKey = `pack.c11.monsters.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.monsters.${spec.id}.lore`;
  const isWonder = spec.category === 'biome_wonder';
  const declaredPrimitives = isWonder ? 120 : 62;
  const declaredVertices = isWonder ? 3600 : 3100;
  const measured = getMeasuredMidTierMetrics(spec, declaredPrimitives, declaredVertices);
  const bounds = measured.bounds;
  const colliders = makeColliders(spec.id, bounds, 'monster_field_track', 2);
  const iconRecipe = makeIconRecipe(spec.id, 34, 30);
  const budget = makeBudget(
    spec.category,
    declaredPrimitives,
    declaredVertices,
    spec.voxelSizeMeters
  );

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: 'fam_c11_monster_field_trace',
    ecosystemBiome: spec.ecosystemBiome,
    climateTags: spec.climateTags,
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const trackingTraceMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
    ecosystemBiome: spec.ecosystemBiome,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: 'BiomeAndLandformBase',
    polityId: spec.polityId,
    ecosystemBiome: spec.ecosystemBiome,
    sourceMonsterId: spec.sourceMonsterId,
    trackingTraceMeta,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,

    createInstance() {
      const inst = new BiomeAndLandformBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        biomeKey: spec.ecosystemBiome,
        topTurfPalette: spec.palette.slice(0, 3),
        subSoilPalette: spec.palette.slice(3, 5),
        cliffStrataPalette: spec.palette.slice(5, 8),
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.trackingTraceMeta = trackingTraceMeta;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC11MidTierAssetVisual(spec, ctx);
    },
  });
}

function materializeCarvedPartEntry(spec) {
  const i18nKey = `pack.c11.monsters.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.monsters.${spec.id}.lore`;
  const declaredPrimitives = 70;
  const declaredVertices = 3400;
  const measured = getMeasuredMidTierMetrics(spec, declaredPrimitives, declaredVertices);
  const bounds = measured.bounds;
  const colliders = makeColliders(spec.id, bounds, 'carved_monster_part_hitbox', 2);
  const iconRecipe = makeIconRecipe(spec.id, 35, 27);
  const budget = makeBudget('relic', declaredPrimitives, declaredVertices, spec.voxelSizeMeters);

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'armor_relic',
    familyId: 'fam_c11_carved_monster_trophy',
    ecosystemBiome: spec.ecosystemBiome,
    climateTags: spec.climateTags,
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const carvedPartMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
    ecosystemBiome: spec.ecosystemBiome,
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
    ecosystemBiome: spec.ecosystemBiome,
    sourceMonsterId: spec.sourceMonsterId,
    carvedPartMeta,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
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
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.rarityTier >= 3 ? 'C' : 'D',
        appraisalDifficultyDc: 13,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity: spec.rarityTier >= 3 ? 'rare' : 'uncommon',
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.carvedPartMeta = carvedPartMeta;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC11MidTierAssetVisual(
        { ...spec, category: 'relic', sculptMode: 'carved_monster_part' },
        ctx
      );
    },
  });
}

function upgradeMidTierBeastFullEntry(entry) {
  return upgradeMidTierBeastPart2Entry(upgradeMidTierBeastPart1Entry(entry));
}

export const MID_TIER_BEAST_ENTRIES = Object.freeze(
  MID_TIER_HUNTING_BEAST_SPECS.map((spec) =>
    upgradeMidTierBeastFullEntry(materializeMidTierBeastEntry(spec))
  )
);

export const MID_TIER_TRACK_ENTRIES = Object.freeze(
  MID_TIER_FIELD_TRACK_SPECS.map((spec) =>
    upgradeMidTierBeastFullEntry(materializeFieldTrackEntry(spec))
  )
);

export const MID_TIER_CARVED_PART_ENTRIES = Object.freeze(
  MID_TIER_CARVED_PART_SPECS.map((spec) =>
    upgradeMidTierBeastFullEntry(materializeCarvedPartEntry(spec))
  )
);

export const entries = Object.freeze([
  ...MID_TIER_BEAST_ENTRIES,
  ...MID_TIER_TRACK_ENTRIES,
  ...MID_TIER_CARVED_PART_ENTRIES,
]);

if (DESCRIPTOR_METRICS_BY_ID.size !== entries.length) {
  const knownIds = new Set(entries.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${entries.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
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
  c11_mhb_mon_ashthroat_firejet_salamander: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.455, y: 0.0, z: -1.378 }), max: Object.freeze({ x: 0.455, y: 0.728, z: 1.378 }) }) }),
  c11_mhb_mon_biolume_venomsilk_spider: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.99, y: 0.0, z: -0.87 }), max: Object.freeze({ x: 0.99, y: 0.82, z: 0.87 }) }) }),
  c11_mhb_mon_blind_hookclaw_olm: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0.0, z: -1.308 }), max: Object.freeze({ x: 0.588, y: 0.864, z: 1.308 }) }) }),
  c11_mhb_mon_chillcrest_white_ape: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.5875, y: 0.0, z: -0.7125 }), max: Object.freeze({ x: 0.5875, y: 1.525, z: 0.7125 }) }) }),
  c11_mhb_mon_coral_thornback_turtle: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.546, y: 0.0, z: -1.05 }), max: Object.freeze({ x: 0.546, y: 1.064, z: 1.05 }) }) }),
  c11_mhb_mon_crimsonmane_crag_lion: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.429, y: 0.0, z: -1.331 }), max: Object.freeze({ x: 0.429, y: 1.21, z: 1.331 }) }) }),
  c11_mhb_mon_crystalback_burrow_beetle: Object.freeze({ mod: _p2Mod6, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.871, y: 0.0, z: -0.949 }), max: Object.freeze({ x: 0.871, y: 1.248, z: 0.949 }) }) }),
  c11_mhb_mon_frostfang_tundra_wolf: Object.freeze({ mod: _p2Mod7, creature: true, vs: 0.013, bounds: Object.freeze({ min: Object.freeze({ x: -0.2645, y: 0.0, z: -1.104 }), max: Object.freeze({ x: 0.2645, y: 1.196, z: 1.104 }) }) }),
  c11_mhb_mon_goldscale_rattle_python: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.325, y: 0.0, z: -1.664 }), max: Object.freeze({ x: 0.325, y: 0.624, z: 1.664 }) }) }),
  c11_mhb_mon_ironmane_splitwood_boar: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.319, y: 0.0, z: -1.012 }), max: Object.freeze({ x: 0.319, y: 1.21, z: 1.012 }) }) }),
  c11_mhb_mon_ironplume_strike_eagle: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -1.764, y: 0.0, z: -0.888 }), max: Object.freeze({ x: 1.764, y: 1.728, z: 0.888 }) }) }),
  c11_mhb_mon_lodestone_rockplate_beast: Object.freeze({ mod: _p2Mod11, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4375, y: 0.0, z: -1.15 }), max: Object.freeze({ x: 0.4375, y: 1.15, z: 1.15 }) }) }),
  c11_mhb_mon_magmashell_rollrock_beast: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.462, y: 0.0, z: -1.176 }), max: Object.freeze({ x: 0.462, y: 0.868, z: 1.176 }) }) }),
  c11_mhb_mon_miasma_bonespike_newt: Object.freeze({ mod: _p2Mod13, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.539, y: 0.0, z: -1.584 }), max: Object.freeze({ x: 0.539, y: 0.77, z: 1.584 }) }) }),
  c11_mhb_mon_mistwood_mimic_mantis: Object.freeze({ mod: _p2Mod14, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -1.548, y: 0.0, z: -0.888 }), max: Object.freeze({ x: 1.548, y: 1.776, z: 0.888 }) }) }),
  c11_mhb_mon_mossback_maul_bear: Object.freeze({ mod: _p2Mod15, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4875, y: 0.0, z: -0.825 }), max: Object.freeze({ x: 0.4875, y: 1.3, z: 0.825 }) }) }),
  c11_mhb_mon_mudarmor_gator_tortoise: Object.freeze({ mod: _p2Mod16, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.518, y: 0.0, z: -1.414 }), max: Object.freeze({ x: 0.518, y: 0.84, z: 1.414 }) }) }),
  c11_mhb_mon_obsidian_bonecrush_hound: Object.freeze({ mod: _p2Mod17, creature: true, vs: 0.013, bounds: Object.freeze({ min: Object.freeze({ x: -0.25, y: 0.0, z: -1.16 }), max: Object.freeze({ x: 0.25, y: 1.02, z: 1.16 }) }) }),
  c11_mhb_mon_redrock_ramhorn_drake: Object.freeze({ mod: _p2Mod18, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.688, y: 0.0, z: -1.44 }), max: Object.freeze({ x: 0.688, y: 1.6, z: 1.44 }) }) }),
  c11_mhb_mon_rimeplate_boulder_armadillo: Object.freeze({ mod: _p2Mod19, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4625, y: 0.0, z: -0.9625 }), max: Object.freeze({ x: 0.4625, y: 0.925, z: 0.9625 }) }) }),
  c11_mhb_mon_saltcrust_waterjet_beast: Object.freeze({ mod: _p2Mod20, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.455, y: 0.0, z: -1.378 }), max: Object.freeze({ x: 0.455, y: 0.806, z: 1.378 }) }) }),
  c11_mhb_mon_sanddive_sickle_scorpion: Object.freeze({ mod: _p2Mod21, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.91, y: 0.0, z: -1.07 }), max: Object.freeze({ x: 0.91, y: 1.28, z: 1.07 }) }) }),
  c11_mhb_mon_sawclaw_reef_giantcrab: Object.freeze({ mod: _p2Mod22, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -1.302, y: 0.0, z: -0.994 }), max: Object.freeze({ x: 1.302, y: 1.232, z: 0.994 }) }) }),
  c11_mhb_mon_snowpeak_hooktalon_vulture: Object.freeze({ mod: _p2Mod23, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -1.38, y: 0.0, z: -0.888 }), max: Object.freeze({ x: 1.38, y: 0.96, z: 0.888 }) }) }),
  c11_mhb_mon_sulfur_twinhorn_bull: Object.freeze({ mod: _p2Mod24, creature: true, vs: 0.016, bounds: Object.freeze({ min: Object.freeze({ x: -0.518, y: 0.0, z: -1.036 }), max: Object.freeze({ x: 0.518, y: 1.316, z: 1.036 }) }) }),
  c11_mhb_mon_thermgale_wingsand_ray: Object.freeze({ mod: _p2Mod25, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -1.419, y: 0.0, z: -1.43 }), max: Object.freeze({ x: 1.419, y: 0.374, z: 1.43 }) }) }),
  c11_mhb_mon_thunderhoof_gallop_beast: Object.freeze({ mod: _p2Mod26, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.35, y: 0.0, z: -1.358 }), max: Object.freeze({ x: 0.35, y: 2.184, z: 1.358 }) }) }),
  c11_mhb_mon_twintail_gale_weasel: Object.freeze({ mod: _p2Mod27, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.473, y: 0.0, z: -0.99 }), max: Object.freeze({ x: 0.473, y: 0.704, z: 0.99 }) }) }),
  c11_mhb_mon_venomsac_bellow_toad: Object.freeze({ mod: _p2Mod28, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.507, y: 0.0, z: -0.793 }), max: Object.freeze({ x: 0.507, y: 0.728, z: 0.793 }) }) }),
  c11_mhb_mon_venomthorn_crest_lizard: Object.freeze({ mod: _p2Mod29, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.43, y: 0.0, z: -1.4 }), max: Object.freeze({ x: 0.43, y: 0.72, z: 1.4 }) }) }),
  c11_mhb_mon_voltfin_tiger_landshark: Object.freeze({ mod: _p2Mod30, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.592, y: 0.0, z: -1.68 }), max: Object.freeze({ x: 0.592, y: 1.504, z: 1.68 }) }) }),
  c11_mhb_mon_windblade_horned_drake: Object.freeze({ mod: _p2Mod31, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -1.5125, y: 0.0, z: -1.1875 }), max: Object.freeze({ x: 1.5125, y: 1.025, z: 1.1875 }) }) }),
  c11_mhb_prt_boulder_armadillo_rimeshell: Object.freeze({ mod: _p45Mod0, vs: 0.012, span: Object.freeze([54, 38, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.222, y: 0.0, z: -0.168 }), max: Object.freeze({ x: 0.222, y: 0.384, z: 0.168 }) }) }),
  c11_mhb_prt_burrow_beetle_amethystback: Object.freeze({ mod: _p45Mod1, vs: 0.015, span: Object.freeze([44, 40, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2175, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.2175, y: 0.555, z: 0.24 }) }) }),
  c11_mhb_prt_firejet_lizard_flamesac: Object.freeze({ mod: _p45Mod2, vs: 0.005, span: Object.freeze([56, 44, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1175, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.1175, y: 0.215, z: 0.0975 }) }) }),
  c11_mhb_prt_gallop_beast_thunderhorn: Object.freeze({ mod: _p45Mod3, vs: 0.008, span: Object.freeze([64, 44, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.2, y: 0.312, z: 0.108 }) }) }),
  c11_mhb_prt_maul_bear_padhide: Object.freeze({ mod: _p45Mod4, vs: 0.012, span: Object.freeze([54, 44, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.24, y: 0.504, z: 0.126 }) }) }),
  c11_mhb_prt_mimic_mantis_jadeblade: Object.freeze({ mod: _p45Mod5, vs: 0.015, span: Object.freeze([54, 34, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3225, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.3225, y: 0.45, z: 0.0975 }) }) }),
  c11_mhb_prt_ramhorn_drake_redhorn: Object.freeze({ mod: _p45Mod6, vs: 0.005, span: Object.freeze([64, 44, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.12, y: 0.0, z: -0.0625 }), max: Object.freeze({ x: 0.12, y: 0.19, z: 0.0625 }) }) }),
  c11_mhb_prt_sawclaw_crab_pincerplate: Object.freeze({ mod: _p45Mod7, vs: 0.008, span: Object.freeze([66, 44, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.212, y: 0.0, z: -0.092 }), max: Object.freeze({ x: 0.212, y: 0.328, z: 0.092 }) }) }),
  c11_mhb_trk_crest_lizard_molthusk: Object.freeze({ mod: _p6fMod0, vs: 0.014, span: Object.freeze([56, 34, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.308, y: 0, z: -0.252 }), max: Object.freeze({ x: 0.308, y: 0.364, z: 0.252 }) }) }),
  c11_mhb_trk_splitwood_boar_mudtracks: Object.freeze({ mod: _p6fMod1, vs: 0.015, span: Object.freeze([58, 34, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.36, y: 0, z: -0.3 }), max: Object.freeze({ x: 0.36, y: 0.39, z: 0.3 }) }) }),
  c11_mhb_trk_reef_crab_shellmiddens: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([60, 22, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.5, y: 0, z: -1.4 }), max: Object.freeze({ x: 1.5, y: 1.1, z: 1.4 }) }) }),
  c11_mhb_trk_rollrock_slag_roost: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([115, 50, 115]), bounds: Object.freeze({ min: Object.freeze({ x: -2.875, y: 0, z: -2.875 }), max: Object.freeze({ x: 2.875, y: 2.5, z: 2.875 }) }) }),
  c11_mhb_trk_sickle_scorpion_funnelpit: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([115, 59, 115]), bounds: Object.freeze({ min: Object.freeze({ x: -2.875, y: 0, z: -2.875 }), max: Object.freeze({ x: 2.875, y: 2.95, z: 2.875 }) }) }),
  c11_mhb_trk_strike_eagle_cliffeyrie: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([88, 98, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -2.2, y: 0, z: -2.2 }), max: Object.freeze({ x: 2.2, y: 4.9, z: 2.2 }) }) }),
  c11_mhb_trk_tundra_wolf_iceboneden: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([124, 69, 93]), bounds: Object.freeze({ min: Object.freeze({ x: -3.1, y: 0, z: -2.325 }), max: Object.freeze({ x: 3.1, y: 3.45, z: 2.325 }) }) }),
  c11_mhb_trk_venomsilk_cocoon_hollow: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([104, 85, 102]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6, y: 0, z: -2.55 }), max: Object.freeze({ x: 2.6, y: 4.25, z: 2.55 }) }) }),
});
const _w26dBasePack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

// Wave-26D eyelessWaiver live metadata forwarding
const _w26dPatchedEntries = Object.freeze(_w26dBasePack.entries.map((e) => (e && e.id === 'c11_mhb_mon_blind_hookclaw_olm' ? Object.freeze({ ...e, eyelessWaiver: true }) : e)));
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(Object.freeze({ ..._w26dBasePack, entries: _w26dPatchedEntries }));
export default pack;

