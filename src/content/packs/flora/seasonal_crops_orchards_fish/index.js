/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/index.js
 * Wave 7 Round C7 Agent 7 — Resculpt Wave R1-01 (`pack_c7_seasonal_crops_orchards_fish`):
 *   - 24 Seasonal Crops & Orchard Trees (`flora` -> `BiomeAndLandformBase`, 3-stage `cropGrowthMeta`)
 *   - 24 Stream, Lake, Coastal & Abyssal Fish / Shellfish (`fauna` -> `NaturalFaunaSizeTierArchetypeBase`)
 *   - 6 Angling & Livestock Husbandry Interactive Props (`prop` -> `IsekaiRelicAndGuildArtifactBase`)
 * Total: 54 entries, all declaring `domain: 'flora'`, stable `i18nKey` / `i18nLoreKey`,
 * with Part 1 (18) + Part 2 (18) + Part 3 (18) upgraded to V3 Mastercraft (`54/54` full pack).
 */

import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { AQUATIC_FISH_SPECS } from './aquaticFishCatalog.js';
import { CROPS_ORCHARDS_SPECS } from './cropsOrchardsCatalog.js';
import { SLOW_LIFE_SCULPTORS } from './slowLifeSculptors.js';
import { SLOW_LIFE_TOOLS_SPECS } from './slowLifeToolsCatalog.js';
import { upgradeSlowLifePart1Entry } from './mastercraftPart1.js';
import { upgradeSlowLifePart2Entry } from './mastercraftPart2.js';
import { upgradeSlowLifePart3Entry } from './mastercraftPart3.js';
import {
  SHARED_SLOW_LIFE_MATERIALS,
  VALID_GROWTH_STAGES,
  buildSlowLifeVisualHandle,
} from './voxelSlowLifeMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_blind_cave_whitefish.js';
import * as _p2Mod1 from './b6_p2_blueback_mackerel.js';
import * as _p2Mod2 from './b6_p2_broadback_black_carp.js';
import * as _p2Mod3 from './b6_p2_coldspring_taimen.js';
import * as _p2Mod4 from './b6_p2_goldfin_sea_bream.js';
import * as _p2Mod5 from './b6_p2_goldwhisker_river_carp.js';
import * as _p2Mod6 from './b6_p2_largemouth_black_bass.js';
import * as _p2Mod7 from './b6_p2_longwhisker_catfish.js';
import * as _p2Mod8 from './b6_p2_mottled_swimming_crab.js';
import * as _p2Mod9 from './b6_p2_redspot_brook_trout.js';
import * as _p2Mod10 from './b6_p2_silverbelly_sea_bass.js';
import * as _p2Mod11 from './b6_p2_silverscale_minnow.js';
import * as _p2Mod12 from './b6_p2_yellowbelly_pond_loach.js';
import * as _p3Mod0 from './p3f_blueback_river_eel.js';
import * as _p3Mod1 from './p3f_cavern_glass_shrimp.js';
import * as _p3Mod2 from './p3f_deeppool_snakehead.js';
import * as _p3Mod3 from './p3f_deepsea_flat_flounder.js';
import * as _p3Mod4 from './p3f_glow_coldwater_squid.js';
import * as _p3Mod5 from './p3f_greenback_softshell_turtle.js';
import * as _p3Mod6 from './p3f_greenshell_river_mussel.js';
import * as _p3Mod7 from './p3f_ironshell_creek_crab.js';
import * as _p3Mod8 from './p3f_redshell_sea_prawn.js';
import * as _p3Mod9 from './p3f_reedbed_grass_shrimp.js';
import * as _p3Mod10 from './p3f_thickmeat_sea_scallop.js';
import * as _p6fMod0 from './p6f_c7_life_bamboo_long_fishing_rod.js';
import * as _p6fMod1 from './p6f_c7_life_bankside_landing_net.js';
import * as _p6fMod2 from './p6f_c7_life_brassbell_shepherd_crook.js';
import * as _p6fMod3 from './p6f_c7_life_float_bait_tackle_box.js';
import * as _p6fMod4 from './p6f_c7_life_twinblade_wool_shears.js';
import * as _w7FlrGlow from './standalone/w7_flora_c7_life_crevice_glow_mushroom.js';
import * as _w7Flr0 from './standalone/w7_flora_c7_life_crisp_red_apple_tree.js';
import * as _w7Flr1 from './standalone/w7_flora_c7_life_early_sweet_cherry_tree.js';
import * as _w7Flr2 from './standalone/w7_flora_c7_life_glen_nectar_tree.js';
import * as _w7Flr3 from './standalone/w7_flora_c7_life_golden_honey_pear_tree.js';
import * as _w7Flr4 from './standalone/w7_flora_c7_life_honey_peach_tree.js';
import * as _w8aMod0 from './standalone/w8_atomic_c7_life_warm_straw_brood_nest.js';

export { VALID_GROWTH_STAGES };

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
  'BiomeAndLandformBase',
  'NaturalFaunaSizeTierArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const ALL_54_SPECS = Object.freeze([
  ...CROPS_ORCHARDS_SPECS,
  ...AQUATIC_FISH_SPECS,
  ...SLOW_LIFE_TOOLS_SPECS,
]);

const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_EPSILON = 1e-6;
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
  if (!Array.isArray(arr)) {
    throw new TypeError(`${PACK_ID} descriptorMetrics.json ${label} must be an array`);
  }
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
}

function readPositiveSafeInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val <= 0) {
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

function freezeMeasuredBounds(rawBounds, label, id) {
  if (!isPlainMetricsObject(rawBounds)) {
    throw new TypeError(`Invalid bounds for "${id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(rawBounds, DESCRIPTOR_METRICS_BOUNDS_KEYS, label);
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
  assertCleanMetricsKeys(rawLod, null, label);
  const bounds = freezeMeasuredBounds(readOwnMetricsData(rawLod, 'bounds', `${label}.bounds`), `${label}.bounds`, id);
  const buildHash = readOwnMetricsData(rawLod, 'buildHash', `${label}.buildHash`);
  if (typeof buildHash !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(buildHash)) {
    throw new TypeError(`Invalid buildHash at "${label}.buildHash" in ${PACK_ID} descriptorMetrics.json`);
  }
  const vertexCount = readPositiveSafeInt(rawLod, 'vertexCount', `${label}.vertexCount`);
  readPositiveSafeInt(rawLod, 'triangleCount', `${label}.triangleCount`);
  readPositiveSafeInt(rawLod, 'quadCount', `${label}.quadCount`);
  const primitiveCount = readPositiveSafeInt(rawLod, 'primitiveCount', `${label}.primitiveCount`);
  const drawCalls = readPositiveSafeInt(rawLod, 'drawCalls', `${label}.drawCalls`);
  readPositiveSafeInt(rawLod, 'solidVoxels', `${label}.solidVoxels`);
  readPositiveSafeInt(rawLod, 'distinctColorCount', `${label}.distinctColorCount`);
  const voxelSizeMeters = readPositiveFinite(rawLod, 'voxelSizeMeters', `${label}.voxelSizeMeters`);
  return { bounds, vertexCount, primitiveCount, drawCalls, voxelSizeMeters };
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
    const metricsPath = `${rowPath}.metrics`;
    const metrics = readOwnMetricsData(row, 'metrics', metricsPath);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(metrics, null, metricsPath);
    const bounds = freezeMeasuredBounds(readOwnMetricsData(metrics, 'bounds', `${metricsPath}.bounds`), `${metricsPath}.bounds`, id);
    if (bounds.min.y !== 0) {
      throw new RangeError(`Non-zero bounds.min.y (${bounds.min.y}) for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    const declaredVertices = readPositiveSafeInt(metrics, 'declaredVertices', `${metricsPath}.declaredVertices`);
    const declaredPrimitives = readPositiveSafeInt(metrics, 'declaredPrimitives', `${metricsPath}.declaredPrimitives`);
    const declaredDrawCalls = readPositiveSafeInt(metrics, 'declaredDrawCalls', `${metricsPath}.declaredDrawCalls`);
    const voxelSizeMeters = readPositiveFinite(metrics, 'voxelSizeMeters', `${metricsPath}.voxelSizeMeters`);
    const lod0 = validateMeasuredLod(readOwnMetricsData(metrics, 'lod0', `${metricsPath}.lod0`), `${metricsPath}.lod0`, id);
    validateMeasuredLod(readOwnMetricsData(metrics, 'lod1', `${metricsPath}.lod1`), `${metricsPath}.lod1`, id);
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (
        Math.abs(bounds.min[axis] - lod0.bounds.min[axis]) > DESCRIPTOR_METRICS_EPSILON ||
        Math.abs(bounds.max[axis] - lod0.bounds.max[axis]) > DESCRIPTOR_METRICS_EPSILON
      ) {
        throw new Error(`Mismatched bounds vs lod0.bounds for "${id}" on axis "${axis}" in ${PACK_ID} descriptorMetrics.json`);
      }
    }
    if (declaredVertices !== lod0.vertexCount) {
      throw new Error(`descriptorMetrics.json declaredVertices mismatch for "${id}": stored=${declaredVertices}, lod0=${lod0.vertexCount}`);
    }
    if (declaredPrimitives !== lod0.primitiveCount) {
      throw new Error(`descriptorMetrics.json declaredPrimitives mismatch for "${id}": stored=${declaredPrimitives}, lod0=${lod0.primitiveCount}`);
    }
    if (declaredDrawCalls !== lod0.drawCalls) {
      throw new Error(`descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${declaredDrawCalls}, lod0=${lod0.drawCalls}`);
    }
    if (Math.abs(voxelSizeMeters - lod0.voxelSizeMeters) > DESCRIPTOR_METRICS_EPSILON) {
      throw new Error(`descriptorMetrics.json voxelSizeMeters mismatch for "${id}": stored=${voxelSizeMeters}, lod0=${lod0.voxelSizeMeters}`);
    }
    metricsById.set(
      id,
      Object.freeze({
        bounds,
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

function getMeasuredSlowLifeMetrics(spec) {
  const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(spec.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  const cap = ASSET_BUDGETS[spec.category];
  if (!cap) {
    throw new Error(`Missing ASSET_BUDGETS cap for category "${spec.category}" on "${spec.id}"`);
  }
  if (measured.declaredVertices > cap.maxVertices) {
    throw new RangeError(`descriptorMetrics.json declaredVertices (${measured.declaredVertices}) exceeds cap ${cap.maxVertices} for "${spec.id}"`);
  }
  if (measured.declaredPrimitives > cap.maxPrimitives) {
    throw new RangeError(`descriptorMetrics.json declaredPrimitives (${measured.declaredPrimitives}) exceeds cap ${cap.maxPrimitives} for "${spec.id}"`);
  }
  if (measured.declaredDrawCalls > cap.maxDrawCalls) {
    throw new RangeError(`descriptorMetrics.json declaredDrawCalls (${measured.declaredDrawCalls}) exceeds cap ${cap.maxDrawCalls} for "${spec.id}"`);
  }
  const sharedMaterials = SHARED_SLOW_LIFE_MATERIALS[spec.category];
  if (!Array.isArray(sharedMaterials) || measured.declaredDrawCalls > sharedMaterials.length) {
    throw new RangeError(`descriptorMetrics.json declaredDrawCalls (${measured.declaredDrawCalls}) exceeds shared material count for "${spec.id}"`);
  }
  return measured;
}

function createPolymorphicSlowLifeInstance(entry, spec) {
  if (spec.baseClass === 'BiomeAndLandformBase') {
    const p = spec.palette;
    const inst = new BiomeAndLandformBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      biomeKey: `slow_life_${entry.id}`,
      elevationRange: [0.5, 28.0],
      moistureRange: [0.35, 0.85],
      temperatureRange: [0.15, 0.82],
      topTurfPalette: [p.soilTop, p.leafMid, p.fruitMain],
      subSoilPalette: [p.soilDark, p.soilTop],
      cliffStrataPalette: [p.soilDark, p.stemWood],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'pastoral_bloom',
      floraTypes: [entry.id],
      sampleElevationFn(wx, wz) {
        return Math.round(Math.sin(wx * 0.25) * Math.cos(wz * 0.25) * 0.08 * 1000) / 1000;
      },
      stampWonderFn(painter, wx, wy, wz) {
        if (painter && typeof painter.addBox === 'function') {
          painter.addBox(wx - 0.4, wy, wz - 0.4, 0.8, 0.4, 0.8, p.fruitMain);
        } else if (painter && typeof painter.box === 'function') {
          painter.box(wx - 1, wy, wz - 1, wx + 1, wy + 2, wz + 1, p.fruitMain);
        }
      },
    });
    inst.cropGrowthMeta = entry.cropGrowthMeta;
    return inst;
  }

  if (spec.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
    const inst = new NaturalFaunaSizeTierArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      voxelSize: spec.voxelSizeMeters,
      habitatMedium: spec.habitatMedium,
      dietType: spec.dietType,
      enforcePlainNaming: true,
    });
    inst.aquaticEcologyMeta = entry.aquaticEcologyMeta;
    return inst;
  }

  if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
    const tm = spec.toolRoleMeta;
    return new IsekaiRelicAndGuildArtifactBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: tm.requiredGuildPlateRank,
      appraisalDifficultyDc: 8,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: entry.name,
        maskedLoreZh: entry.lore,
        apparentRarity: 'common',
        disguisedStats: { durabilityMax: tm.durabilityMax },
        suspiciousAuraHintZh: '手感扎实顺手的农渔常备器具',
      },
      revealedTrueState: {
        trueNameZh: entry.name,
        trueLoreZh: entry.lore,
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: {
          toolKind: tm.toolKind,
          durabilityMax: tm.durabilityMax,
          skillBonusTag: tm.skillBonusTag,
        },
        passivePowers: [tm.skillBonusTag],
      },
    });
  }

  throw new Error(`Unsupported baseClass "${spec.baseClass}" on "${spec.id}"`);
}

function createSlowLifeEntryDescriptor(spec) {
  const sculptFn = SLOW_LIFE_SCULPTORS[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const measured = getMeasuredSlowLifeMetrics(spec);
  const staticBounds = measured.bounds;

  const cap = ASSET_BUDGETS[spec.category];
  const sharedMaterials = SHARED_SLOW_LIFE_MATERIALS[spec.category];
  const isFlora = spec.category === 'flora';

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: isFlora && !spec.cropGrowthMeta?.isOrchardTree ? 2 : 1,
    isTrigger: isFlora && !spec.cropGrowthMeta?.isOrchardTree,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    bounds: staticBounds,
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: isFlora ? 'instanced_micro_voxel' : 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys: sharedMaterials,
    instanced: isFlora,
    voxelSizeMeters: spec.voxelSizeMeters,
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
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const creatureMeta =
    spec.category === 'fauna'
      ? Object.freeze({
          rigCategory: spec.rigCategory,
          sizeTier: spec.sizeTier,
          voxelSizeMeters: spec.voxelSizeMeters,
          plainNamingVerified: validatePlainNaturalFaunaName(spec.name).valid,
        })
      : undefined;

  const entry = {
    id: spec.id,
    i18nKey: `pack.c7.flora.${spec.id}.name`,
    i18nLoreKey: `pack.c7.flora.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'flora',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: staticBounds,
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    ...(spec.cropGrowthMeta ? { cropGrowthMeta: spec.cropGrowthMeta } : {}),
    ...(spec.aquaticEcologyMeta ? { aquaticEcologyMeta: spec.aquaticEcologyMeta } : {}),
    ...(spec.toolRoleMeta ? { toolRoleMeta: spec.toolRoleMeta } : {}),
    ...(spec.discoveryMeta ? { discoveryMeta: spec.discoveryMeta } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    createInstance() {
      return createPolymorphicSlowLifeInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildSlowLifeVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

const SLOW_LIFE_ENTRIES = Object.freeze(
  ALL_54_SPECS.map((spec) =>
    upgradeSlowLifePart3Entry(
      upgradeSlowLifePart2Entry(upgradeSlowLifePart1Entry(createSlowLifeEntryDescriptor(spec)))
    )
  )
);

if (DESCRIPTOR_METRICS_BY_ID.size !== SLOW_LIFE_ENTRIES.length) {
  const knownIds = new Set(SLOW_LIFE_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${SLOW_LIFE_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const activePackRecords = new Set();
let _slowLifeLoadSeq = 0;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'flora',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: SLOW_LIFE_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      SLOW_LIFE_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    let cancelScope = null;

    const record = Object.freeze({
      packId: PACK_ID,
      entries: SLOW_LIFE_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const stop = cancelScope;
        cancelScope = null;
        if (typeof stop === 'function' && (!scope || !scope.disposed)) {
          stop();
        }
      },
    });

    activePackRecords.add(record);
    if (scope && !scope.disposed) {
      try {
        if (typeof scope.onDispose === 'function') {
          const cancel = scope.onDispose(() => {
            cancelScope = null;
            record.dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } else if (typeof scope.trackDisposable === 'function') {
          _slowLifeLoadSeq += 1;
          const tracked = scope.trackDisposable(
            () => {
              cancelScope = null;
              record.dispose();
            },
            {
              id: `${PACK_ID}_loaded_${_slowLifeLoadSeq}`,
              kind: 'other',
              category: 'pack_record',
            }
          );
          if (tracked && tracked !== scope && !disposed) {
            if (typeof tracked === 'function') {
              cancelScope = tracked;
            } else if (typeof tracked.release === 'function') {
              cancelScope = () => tracked.release();
            } else if (typeof tracked.dispose === 'function') {
              cancelScope = () => {
                if (!tracked.disposed) tracked.dispose();
              };
            }
          }
        }
      } catch (err) {
        activePackRecords.delete(record);
        disposed = true;
        throw err;
      }
    }

    return record;
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of SLOW_LIFE_ENTRIES) {
      const instance = entry.createInstance();
      if (entry.baseClass === 'BiomeAndLandformBase') {
        registry.registerBiome(instance);
      } else if (entry.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
        registry.registerNaturalFaunaArchetype(instance);
      } else if (entry.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
        registry.registerIsekaiRelicOrArtifact(instance);
      } else {
        throw new Error(`Unexpected baseClass "${entry.baseClass}"`);
      }
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(activePackRecords)) {
      try {
        rec.dispose();
      } catch (_err) {
        // Continue releasing remaining pack records.
      }
    }
    activePackRecords.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c7_life_blind_cave_whitefish: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.099, y: 0.0, z: -0.246 }), max: Object.freeze({ x: 0.099, y: 0.186, z: 0.246 }) }) }),
  c7_life_blueback_mackerel: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.005, bounds: Object.freeze({ min: Object.freeze({ x: -0.0625, y: 0.0, z: -0.1975 }), max: Object.freeze({ x: 0.0625, y: 0.125, z: 0.1975 }) }) }),
  c7_life_broadback_black_carp: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.1665, y: 0.0, z: -0.342 }), max: Object.freeze({ x: 0.1665, y: 0.27, z: 0.342 }) }) }),
  c7_life_coldspring_taimen: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.161, y: 0.0, z: -0.3818 }), max: Object.freeze({ x: 0.161, y: 0.2852, z: 0.3818 }) }) }),
  c7_life_goldfin_sea_bream: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.007, bounds: Object.freeze({ min: Object.freeze({ x: -0.098, y: 0.0, z: -0.2485 }), max: Object.freeze({ x: 0.098, y: 0.259, z: 0.2485 }) }) }),
  c7_life_goldwhisker_river_carp: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.087, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.087, y: 0.168, z: 0.24 }) }) }),
  c7_life_largemouth_black_bass: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1178, y: 0.0, z: -0.2926 }), max: Object.freeze({ x: 0.1178, y: 0.2204, z: 0.2926 }) }) }),
  c7_life_longwhisker_catfish: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.189, y: 0.0, z: -0.3444 }), max: Object.freeze({ x: 0.189, y: 0.2184, z: 0.3444 }) }) }),
  c7_life_mottled_swimming_crab: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0.0, z: -0.192 }), max: Object.freeze({ x: 0.204, y: 0.128, z: 0.192 }) }) }),
  c7_life_redspot_brook_trout: Object.freeze({ mod: _p2Mod9, creature: true, vs: 0.0045, bounds: Object.freeze({ min: Object.freeze({ x: -0.05825, y: 0.0, z: -0.17925 }), max: Object.freeze({ x: 0.05825, y: 0.1215, z: 0.17925 }) }) }),
  c7_life_silverbelly_sea_bass: Object.freeze({ mod: _p2Mod10, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1102, y: 0.0, z: -0.304 }), max: Object.freeze({ x: 0.1102, y: 0.2128, z: 0.304 }) }) }),
  c7_life_silverscale_minnow: Object.freeze({ mod: _p2Mod11, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.0756, y: 0.0, z: -0.2352 }), max: Object.freeze({ x: 0.0756, y: 0.1624, z: 0.2352 }) }) }),
  c7_life_yellowbelly_pond_loach: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.0055, bounds: Object.freeze({ min: Object.freeze({ x: -0.0605, y: 0.0, z: -0.24475 }), max: Object.freeze({ x: 0.0605, y: 0.11, z: 0.24475 }) }) }),
  c7_life_blueback_river_eel: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.0046, bounds: Object.freeze({ min: Object.freeze({ x: -0.0639, y: 0.0, z: -0.3917 }), max: Object.freeze({ x: 0.0639, y: 0.09, z: 0.3917 }) }) }),
  c7_life_cavern_glass_shrimp: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.0058, bounds: Object.freeze({ min: Object.freeze({ x: -0.0783, y: 0.0, z: -0.2465 }), max: Object.freeze({ x: 0.0783, y: 0.1624, z: 0.2465 }) }) }),
  c7_life_deeppool_snakehead: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.14875, y: 0.0, z: -0.391 }), max: Object.freeze({ x: 0.14875, y: 0.204, z: 0.391 }) }) }),
  c7_life_deepsea_flat_flounder: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.0072, bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.2556 }), max: Object.freeze({ x: 0.162, y: 0.0792, z: 0.2556 }) }) }),
  c7_life_glow_coldwater_squid: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.0045, bounds: Object.freeze({ min: Object.freeze({ x: -0.0825, y: 0.0, z: -0.31375 }), max: Object.freeze({ x: 0.0825, y: 0.085, z: 0.31375 }) }) }),
  c7_life_greenback_softshell_turtle: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.17625, y: 0.0, z: -0.315 }), max: Object.freeze({ x: 0.17625, y: 0.1275, z: 0.315 }) }) }),
  c7_life_greenshell_river_mussel: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.124, y: 0.0, z: -0.18 }), max: Object.freeze({ x: 0.124, y: 0.184, z: 0.18 }) }) }),
  c7_life_ironshell_creek_crab: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.0068, bounds: Object.freeze({ min: Object.freeze({ x: -0.2091, y: 0.0, z: -0.1479 }), max: Object.freeze({ x: 0.2091, y: 0.1292, z: 0.1479 }) }) }),
  c7_life_redshell_sea_prawn: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.0042, bounds: Object.freeze({ min: Object.freeze({ x: -0.0749, y: 0.0, z: -0.2937 }), max: Object.freeze({ x: 0.0749, y: 0.09, z: 0.2937 }) }) }),
  c7_life_reedbed_grass_shrimp: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.0058, bounds: Object.freeze({ min: Object.freeze({ x: -0.0783, y: 0.0, z: -0.2523 }), max: Object.freeze({ x: 0.0783, y: 0.1682, z: 0.2523 }) }) }),
  c7_life_thickmeat_sea_scallop: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.14025, y: 0.0, z: -0.136 }), max: Object.freeze({ x: 0.14025, y: 0.187, z: 0.136 }) }) }),
  c7_life_bamboo_long_fishing_rod: Object.freeze({ mod: _p6fMod0, vs: 0.012, span: Object.freeze([112, 48, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.642, y: 0, z: -0.078 }), max: Object.freeze({ x: 0.642, y: 0.48, z: 0.078 }) }) }),
  c7_life_bankside_landing_net: Object.freeze({ mod: _p6fMod1, vs: 0.01, span: Object.freeze([48, 34, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -0.215, y: 0, z: -0.525 }), max: Object.freeze({ x: 0.215, y: 0.28, z: 0.525 }) }) }),
  c7_life_brassbell_shepherd_crook: Object.freeze({ mod: _p6fMod2, vs: 0.012, span: Object.freeze([39, 146, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0, z: -0.15 }), max: Object.freeze({ x: 0.174, y: 1.728, z: 0.15 }) }) }),
  c7_life_float_bait_tackle_box: Object.freeze({ mod: _p6fMod3, vs: 0.008, span: Object.freeze([58, 38, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0, z: -0.132 }), max: Object.freeze({ x: 0.204, y: 0.16, z: 0.132 }) }) }),
  c7_life_twinblade_wool_shears: Object.freeze({ mod: _p6fMod4, vs: 0.008, span: Object.freeze([46, 24, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.148, y: 0, z: -0.224 }), max: Object.freeze({ x: 0.148, y: 0.128, z: 0.224 }) }) }),
  c7_life_crevice_glow_mushroom: Object.freeze({ mod: _w7FlrGlow, vs: 0.045, span: Object.freeze([35, 43, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7875, y: 0, z: -0.7425 }), max: Object.freeze({ x: 0.7875, y: 1.935, z: 0.7425 }) }) }),
  c7_life_crisp_red_apple_tree: Object.freeze({ mod: _w7Flr0, vs: 0.05, span: Object.freeze([68, 83, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.7, y: 0, z: -1.8 }), max: Object.freeze({ x: 1.7, y: 4.15, z: 1.8 }) }) }),
  c7_life_early_sweet_cherry_tree: Object.freeze({ mod: _w7Flr1, vs: 0.05, span: Object.freeze([68, 81, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -1.7, y: 0, z: -1.725 }), max: Object.freeze({ x: 1.7, y: 4.05, z: 1.725 }) }) }),
  c7_life_glen_nectar_tree: Object.freeze({ mod: _w7Flr2, vs: 0.05, span: Object.freeze([68, 82, 75]), bounds: Object.freeze({ min: Object.freeze({ x: -1.7, y: 0, z: -1.875 }), max: Object.freeze({ x: 1.7, y: 4.1, z: 1.875 }) }) }),
  c7_life_golden_honey_pear_tree: Object.freeze({ mod: _w7Flr3, vs: 0.05, span: Object.freeze([67, 82, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -1.675, y: 0, z: -1.5 }), max: Object.freeze({ x: 1.675, y: 4.1, z: 1.5 }) }) }),
  c7_life_honey_peach_tree: Object.freeze({ mod: _w7Flr4, vs: 0.05, span: Object.freeze([67, 83, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -1.675, y: 0, z: -1.7 }), max: Object.freeze({ x: 1.675, y: 4.15, z: 1.7 }) }) }),
  c7_life_warm_straw_brood_nest: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([45, 20, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0, z: -0.41 }), max: Object.freeze({ x: 0.45, y: 0.4, z: 0.41 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
