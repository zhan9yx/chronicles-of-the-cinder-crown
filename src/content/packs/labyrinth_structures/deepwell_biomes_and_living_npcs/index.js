/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/index.js
 * Wave 7 Round C7 Agent 10 (`pack_c7_deepwell_biomes_and_living_npcs`) lazy-loadable
 * polymorphic asset pack (`domain: 'labyrinth_structures'`), upgraded 48/48 to V3 Mastercraft.
 *
 * Exports 48 entries:
 * - 18 heterogeneous 100-Floor Deepwell biome strata (`SubterraneanStratumBiomeBase`, Floors 1-100)
 * - 6 subterranean safe-zone rest camps (`LabyrinthInhabitedStructureBase`, doorClearWidthM >= 1.8m)
 * - 24 people-first living resident household/caravan/guild multi-solution encounter templates
 *   (`QuestChainGraphBase` & `InterconnectedSagaThreadNodeBase`, 3 resolution paths each)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  DEEPWELL_BIOME_WONDER_ENTRIES as RAW_BIOME_WONDER_ENTRIES,
  DEEPWELL_SAFE_CAMP_ENTRIES as RAW_SAFE_CAMP_ENTRIES,
} from './deepwellBiomesAndCamps.js';
import { LIVING_NPC_ENCOUNTER_ENTRIES as RAW_LIVING_NPC_ENTRIES } from './livingNpcEncounters.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgradeDeepwellPart1Entry } from './mastercraftPart1.js';
import { upgradeDeepwellPart2Entry } from './mastercraftPart2.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_clockwork_sluice_floodgate.js';
import * as _p45Mod0 from './p4s2_camp_adit_supply_hearth.js';
import * as _p45Mod1 from './p4s2_camp_cliff_lee_shelter.js';
import * as _p45Mod2 from './p4s2_camp_dark_river_boatyard.js';
import * as _p45Mod3 from './p4s2_camp_glowmoss_apothecary.js';
import * as _p45Mod4 from './p4s2_camp_outpost_pavilion.js';
import * as _p45Mod5 from './p4s2_camp_winch_cage_station.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c7_dw_amber_resin_petrified_grove.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c7_dw_basalt_hex_column_terrace.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c7_dw_boiling_spring_steam_bridge.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c7_dw_bronze_bell_echo_gallery.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c7_dw_deepwell_hundredth_threshold.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c7_dw_fluorite_star_vault_cavern.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c7_dw_giant_root_trestle_span.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c7_dw_maglev_shattered_crag_vale.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c7_dw_molten_gold_shaft_platform.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c7_dw_mycelium_hammock_canopy.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c7_dw_rime_ice_crystal_corridor.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c7_dw_rusted_armor_war_causeway.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c7_dw_stalactite_dripstone_hall.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c7_dw_sunken_hull_blackwater_cove.js';
import * as _w7bS2Mod14 from './standalone/w7_wonder_c7_dw_white_salt_crystal_slope.js';
export const PACK_ID = 'pack_c7_deepwell_biomes_and_living_npcs';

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
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters < 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${PACK_ID} descriptorMetrics.json`);
    }
    metricsById.set(
      id,
      Object.freeze({
        bounds: Object.freeze({ min, max }),
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters: voxelSizeMeters === 0 ? 0 : voxelSizeMeters,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function unwrapBaseEntry(entry) {
  let cur = entry;
  const seen = new Set();
  while (
    cur &&
    typeof cur === 'object' &&
    cur.budgetVariant &&
    typeof cur.budgetVariant === 'object' &&
    cur.budgetVariant !== cur &&
    !seen.has(cur.budgetVariant)
  ) {
    seen.add(cur);
    cur = cur.budgetVariant;
  }
  return cur;
}

function verifyBaseEntryMetrics(entry) {
  const baseEntry = unwrapBaseEntry(entry);
  const measured = DESCRIPTOR_METRICS_BY_ID.get(baseEntry.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${baseEntry.id}" in ${PACK_ID}`);
  }
  const expectedVoxelSize = Number(baseEntry.budget?.voxelSizeMeters);
  if (
    !Number.isFinite(expectedVoxelSize) ||
    Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_VOXEL_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${baseEntry.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
    );
  }
  if (baseEntry.category !== 'narrative' && measured.voxelSizeMeters <= 0) {
    throw new TypeError(`Invalid voxelSizeMeters for "${baseEntry.id}" in ${PACK_ID} descriptorMetrics.json`);
  }
  if (measured.declaredVertices !== baseEntry.budget.declaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${baseEntry.id}": stored=${measured.declaredVertices}, expected=${baseEntry.budget.declaredVertices}`
    );
  }
  if (measured.declaredPrimitives !== baseEntry.budget.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${baseEntry.id}": stored=${measured.declaredPrimitives}, expected=${baseEntry.budget.declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== baseEntry.budget.declaredDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${baseEntry.id}": stored=${measured.declaredDrawCalls}, expected=${baseEntry.budget.declaredDrawCalls}`
    );
  }
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (
      Math.abs(measured.bounds.min[axis] - baseEntry.bounds.min[axis]) > DESCRIPTOR_METRICS_BOUNDS_EPSILON ||
      Math.abs(measured.bounds.max[axis] - baseEntry.bounds.max[axis]) > DESCRIPTOR_METRICS_BOUNDS_EPSILON
    ) {
      throw new Error(
        `descriptorMetrics.json bounds mismatch for "${baseEntry.id}" on axis "${axis}"`
      );
    }
  }
  return entry;
}

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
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

function applyMastercraftChain(entry) {
  verifyBaseEntryMetrics(entry);
  const afterPart1 = entry.craftTier === MASTER ? entry : upgradeDeepwellPart1Entry(entry);
  return afterPart1.craftTier === MASTER ? afterPart1 : upgradeDeepwellPart2Entry(afterPart1);
}

export const DEEPWELL_BIOME_WONDER_ENTRIES = Object.freeze(
  RAW_BIOME_WONDER_ENTRIES.map(applyMastercraftChain)
);

export const DEEPWELL_SAFE_CAMP_ENTRIES = Object.freeze(
  RAW_SAFE_CAMP_ENTRIES.map(applyMastercraftChain)
);

export const LIVING_NPC_ENCOUNTER_ENTRIES = Object.freeze(
  RAW_LIVING_NPC_ENTRIES.map(applyMastercraftChain)
);

export const DEEPWELL_AND_LIVING_NPC_ENTRIES = Object.freeze([
  ...DEEPWELL_BIOME_WONDER_ENTRIES,
  ...DEEPWELL_SAFE_CAMP_ENTRIES,
  ...LIVING_NPC_ENCOUNTER_ENTRIES,
]);

if (DESCRIPTOR_METRICS_BY_ID.size !== DEEPWELL_AND_LIVING_NPC_ENTRIES.length) {
  const knownIds = new Set(DEEPWELL_AND_LIVING_NPC_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${DEEPWELL_AND_LIVING_NPC_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

let _loadScopeSeq = 0;

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  SubterraneanStratumBiomeBase: 'registerSubterraneanStratumBiome',
  LabyrinthInhabitedStructureBase: 'registerLabyrinthInhabitedStructure',
  QuestChainGraphBase: 'registerQuestChain',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
});

export function resolveDeepwellStrataForFloor(floorNumber) {
  const f = Math.max(1, Math.min(100, Math.round(Number(floorNumber) || 1)));
  const biomes = DEEPWELL_BIOME_WONDER_ENTRIES.filter(
    (e) => f >= e.deepwellFloorBand[0] && f <= e.deepwellFloorBand[1]
  );
  const safeCamps = DEEPWELL_SAFE_CAMP_ENTRIES.filter(
    (e) => f >= e.deepwellFloorBand[0] && f <= e.deepwellFloorBand[1]
  );
  return Object.freeze({ floor: f, biomes, safeCamps });
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'labyrinth_structures',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'SubterraneanStratumBiomeBase',
    'LabyrinthInhabitedStructureBase',
    'QuestChainGraphBase',
    'InterconnectedSagaThreadNodeBase',
  ]),
  lazyLoadable: true,
  entries: DEEPWELL_AND_LIVING_NPC_ENTRIES,

  async load(scope = null) {
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(
      DEEPWELL_AND_LIVING_NPC_ENTRIES.map((entry) => entry.createInstance())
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
      entries: DEEPWELL_AND_LIVING_NPC_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (let i = 0; i < DEEPWELL_AND_LIVING_NPC_ENTRIES.length; i += 1) {
      const entry = DEEPWELL_AND_LIVING_NPC_ENTRIES[i];
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      if (!methodName || typeof registry[methodName] !== 'function') {
        throw new Error(
          `WorldContentRegistry is missing method "${methodName}" for baseClass "${entry.baseClass}"`
        );
      }
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    // Stateless pack descriptor; runtime visual meshes dispose via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c7_dw_clockwork_sluice_floodgate: Object.freeze({ mod: _p3Mod0, vs: 0.04, span: Object.freeze([132, 116, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.56, y: 0.0, z: -1.92 }), max: Object.freeze({ x: 2.56, y: 4.52, z: 1.92 }) }), kineticParts: [] }),
  c7_dw_camp_adit_supply_hearth: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([120, 92, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 5.6, y: 8.9, z: 4.8 }) }) }),
  c7_dw_camp_cliff_lee_shelter: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([148, 100, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.16, y: 7.12, z: 4.2 }) }) }),
  c7_dw_camp_dark_river_boatyard: Object.freeze({ mod: _p45Mod2, vs: 0.08, span: Object.freeze([144, 98, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.0, y: 7.04, z: 4.48 }) }) }),
  c7_dw_camp_glowmoss_apothecary: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([156, 124, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 5.12, y: 7.92, z: 4.16 }) }) }),
  c7_dw_camp_outpost_pavilion: Object.freeze({ mod: _p45Mod4, vs: 0.08, span: Object.freeze([144, 140, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -5.16 }), max: Object.freeze({ x: 5.16, y: 10.48, z: 5.16 }) }) }),
  c7_dw_camp_winch_cage_station: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([148, 112, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.04 }), max: Object.freeze({ x: 5.0, y: 8.96, z: 4.04 }) }) }),
  c7_dw_amber_resin_petrified_grove: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([127, 145, 131]), bounds: Object.freeze({ min: Object.freeze({ x: -3.175, y: 0, z: -3.275 }), max: Object.freeze({ x: 3.175, y: 7.25, z: 3.275 }) }) }),
  c7_dw_basalt_hex_column_terrace: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([133, 92, 130]), bounds: Object.freeze({ min: Object.freeze({ x: -3.325, y: 0, z: -3.25 }), max: Object.freeze({ x: 3.325, y: 4.6, z: 3.25 }) }) }),
  c7_dw_boiling_spring_steam_bridge: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([137, 65, 117]), bounds: Object.freeze({ min: Object.freeze({ x: -3.425, y: 0, z: -2.925 }), max: Object.freeze({ x: 3.425, y: 3.25, z: 2.925 }) }) }),
  c7_dw_bronze_bell_echo_gallery: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([74, 67, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.85, y: 0, z: -1.2 }), max: Object.freeze({ x: 1.85, y: 3.35, z: 1.2 }) }) }),
  c7_dw_deepwell_hundredth_threshold: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([117, 123, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.925, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.925, y: 6.15, z: 2.7 }) }) }),
  c7_dw_fluorite_star_vault_cavern: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([101, 104, 101]), bounds: Object.freeze({ min: Object.freeze({ x: -2.525, y: 0, z: -2.525 }), max: Object.freeze({ x: 2.525, y: 5.2, z: 2.525 }) }) }),
  c7_dw_giant_root_trestle_span: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([130, 63, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -3.25, y: 0, z: -1.65 }), max: Object.freeze({ x: 3.25, y: 3.15, z: 1.65 }) }) }),
  c7_dw_maglev_shattered_crag_vale: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([103, 89, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.575, y: 4.45, z: 2.625 }) }) }),
  c7_dw_molten_gold_shaft_platform: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([108, 81, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.7, y: 4.05, z: 2.7 }) }) }),
  c7_dw_mycelium_hammock_canopy: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([109, 79, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.725, y: 3.95, z: 2.725 }) }) }),
  c7_dw_rime_ice_crystal_corridor: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([108, 74, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.7, y: 3.7, z: 2.7 }) }) }),
  c7_dw_rusted_armor_war_causeway: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([109, 75, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.725, y: 3.75, z: 2.7 }) }) }),
  c7_dw_stalactite_dripstone_hall: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([129, 149, 126]), bounds: Object.freeze({ min: Object.freeze({ x: -3.225, y: 0, z: -3.15 }), max: Object.freeze({ x: 3.225, y: 7.45, z: 3.15 }) }) }),
  c7_dw_sunken_hull_blackwater_cove: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([137, 82, 129]), bounds: Object.freeze({ min: Object.freeze({ x: -3.425, y: 0, z: -3.225 }), max: Object.freeze({ x: 3.425, y: 4.1, z: 3.225 }) }) }),
  c7_dw_white_salt_crystal_slope: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([136, 86, 130]), bounds: Object.freeze({ min: Object.freeze({ x: -3.4, y: 0, z: -3.25 }), max: Object.freeze({ x: 3.4, y: 4.3, z: 3.25 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
