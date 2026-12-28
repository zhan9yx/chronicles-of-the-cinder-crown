/**
 * @file src/content/packs/monsters/index.js
 * Track C Carbon Subagent C2-02 (`monsters`): `pack_c2_monsters_isekai_ecology`.
 *
 * Exports 10 Isekai labyrinth ecology monsters (`IsekaiMonsterEcologyArchetypeBase`)
 * and 4 multi-joint boss colossi (`ArticulatedCreatureSculptBase`), totaling 14
 * articulated micro-voxel creature assets upgraded 14/14 to V3 Mastercraft.
 */

import {
  ArticulatedCreatureSculptBase,
  IsekaiMonsterEcologyArchetypeBase,
} from '../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  MONSTER_SHARED_MATERIAL_KEYS,
  animateArticulatedMonsterRig,
  buildArticulatedMonsterRig,
  buildLazyMonsterVisualHandle,
} from './articulatedMonsterMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { MONSTER_SCULPT_SPECS } from './monsterSculpts.js';
import { upgradeIsekaiEcologyMonsterEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_aquifer_frostjaw_sea_serpent.js';
import * as _p2Mod1 from './b6_p2_boss_cinder_crown_chimera_lord.js';
import * as _p2Mod2 from './b6_p2_boss_frostspine_ironclad_behemoth.js';
import * as _p2Mod3 from './b6_p2_boss_karst_abyss_hydra_matriarch.js';
import * as _p2Mod4 from './b6_p2_boss_sunken_belfry_bronze_colossus.js';
import * as _p2Mod5 from './b6_p2_colonial_living_plate_armor.js';
import * as _p2Mod6 from './b6_p2_crimson_miasma_carrion_roc.js';
import * as _p2Mod7 from './b6_p2_golden_belfry_gargoyle_sentry.js';
import * as _p2Mod8 from './b6_p2_magma_crucible_salamander.js';
import * as _p2Mod9 from './b6_p2_petrifying_crest_cockatrice.js';
import * as _p2Mod10 from './b6_p2_shrieking_abyss_mandrake.js';
import * as _p2Mod11 from './b6_p2_sporelight_walking_myconid_guard.js';
import * as _p2Mod12 from './b6_p2_stalactite_amber_gel_slime.js';
import * as _p2Mod13 from './b6_p2_treasure_chest_hermit_mimic.js';

const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const DEFAULT_DECLARED_DRAW_CALLS = 2;
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

let _loadScopeSeq = 0;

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

function getMeasuredMonsterMetrics(spec) {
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
  if (measured.declaredVertices !== spec.declaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${spec.declaredVertices}`
    );
  }
  const expectedPrimitives = spec.boxes.length;
  if (measured.declaredPrimitives !== expectedPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${expectedPrimitives}`
    );
  }
  const expectedDrawCalls = spec.declaredDrawCalls ?? DEFAULT_DECLARED_DRAW_CALLS;
  if (measured.declaredDrawCalls !== expectedDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${expectedDrawCalls}`
    );
  }
  return measured;
}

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

export const CANONICAL_MONSTER_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'attack',
  'stagger',
  'defeat',
]);

function roundDim(n, minVal = 0.2) {
  return Math.max(minVal, Math.round(n * 1e4) / 1e4);
}

function buildNormalizedBodyProfile(spec, bounds) {
  const width = bounds.max.x - bounds.min.x;
  const height = bounds.max.y - bounds.min.y;
  const depth = bounds.max.z - bounds.min.z;

  return Object.freeze({
    raceId: spec.id,
    stature: roundDim(height, 0.4),
    shoulderWidth: roundDim(width * 0.62, 0.2),
    chestDepth: roundDim(depth * 0.48, 0.18),
    waistWidth: roundDim(width * 0.48, 0.16),
    hipWidth: roundDim(width * 0.52, 0.18),
    armLength: roundDim(height * 0.38, 0.15),
    legLength: roundDim(height * 0.42, 0.15),
    headScale: 1,
    footPlaneY: 0,
  });
}

function buildDefaultSockets(bounds) {
  const height = bounds.max.y - bounds.min.y;
  return Object.freeze([
    Object.freeze({
      socketId: 'chest',
      parentBoneId: 'chest',
      position: Object.freeze({ x: 0, y: roundDim(height * 0.55, 0.2), z: 0 }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: roundDim(height * 0.85, 0.3), z: 0 }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    }),
  ]);
}

function createMonsterPolymorphicInstance(entry, spec) {
  const commonConfig = {
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    tags: entry.tags,
    icon: entry.iconRecipe.recipeId,
    rigCategory: spec.rigCategory,
    voxelSize: spec.voxelSizeMeters,
    combatStats: {
      ...spec.combatStats,
      abilities: { ...spec.combatStats.abilities },
      actions: [...spec.combatStats.actions],
    },
    buildRigFn(materials, voxelSize = spec.voxelSizeMeters, variantSeed = 0) {
      return buildArticulatedMonsterRig(spec, {
        materials,
        voxelSizeMeters: voxelSize,
        variantSeed,
      });
    },
    animateRigFn(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
      return animateArticulatedMonsterRig(rigGroup, animState, elapsed, dt);
    },
  };

  if (spec.baseClass === 'IsekaiMonsterEcologyArchetypeBase') {
    const inst = new IsekaiMonsterEcologyArchetypeBase({
      ...commonConfig,
      ...spec.ecology,
    });
    inst.sizeTier = spec.sizeTier;
    return inst;
  }

  const bossInst = new ArticulatedCreatureSculptBase(commonConfig);
  bossInst.sizeTier = spec.sizeTier;
  return bossInst;
}

function createMonsterEntryDescriptor(spec) {
  const creatureCap = ASSET_BUDGETS.creature;
  const measured = getMeasuredMonsterMetrics(spec);
  const bounds = measured.bounds;

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: spec.baseClass === 'ArticulatedCreatureSculptBase' ? 'boss_hitbox' : 'monster_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ ...bounds.min }),
      max: Object.freeze({ ...bounds.max }),
    }),
  });

  const colliders = Object.freeze([collider]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: creatureCap.maxPrimitives,
    declaredPrimitives: spec.boxes.length,
    maxVertices: creatureCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: creatureCap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? 2,
    sharedMaterialKeys: MONSTER_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    bodyProfile: buildNormalizedBodyProfile(spec, bounds),
    sockets: buildDefaultSockets(bounds),
    colliders,
    plainNamingVerified: true,
    animateStates: CANONICAL_MONSTER_ANIMATE_STATES,
  });

  const entry = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: 'monsters',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ ...bounds.min }),
      max: Object.freeze({ ...bounds.max }),
    }),
    colliders,
    budget,
    iconRecipe,
    creatureMeta,
    combatStats: Object.freeze({
      ...spec.combatStats,
      abilities: Object.freeze({ ...spec.combatStats.abilities }),
      actions: Object.freeze([...spec.combatStats.actions]),
    }),
    createInstance() {
      return createMonsterPolymorphicInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildLazyMonsterVisualHandle(entry, spec, ctx);
    },
  };

  return Object.freeze(entry);
}

const MONSTER_ENTRIES = Object.freeze(
  MONSTER_SCULPT_SPECS.map((spec) =>
    upgradeIsekaiEcologyMonsterEntry(createMonsterEntryDescriptor(spec))
  )
);

if (DESCRIPTOR_METRICS_BY_ID.size !== MONSTER_ENTRIES.length) {
  const knownIds = new Set(MONSTER_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${MONSTER_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'monsters',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'IsekaiMonsterEcologyArchetypeBase',
    'ArticulatedCreatureSculptBase',
  ]),
  lazyLoadable: true,
  entries: MONSTER_ENTRIES,
  async load(scope = null) {
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(
      MONSTER_ENTRIES.map((entry) => entry.createInstance())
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
      try {
        if (typeof activeScope.onDispose === 'function') {
          const cancel = activeScope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } else if (typeof activeScope.trackDisposable === 'function') {
          _loadScopeSeq += 1;
          const tracked = activeScope.trackDisposable(
            () => {
              cancelScope = null;
              dispose();
            },
            {
              id: `pack_load_${PACK_ID}_${_loadScopeSeq}`,
              category: 'disposable',
            }
          );
          if (tracked && typeof tracked.release === 'function' && !disposed) {
            cancelScope = () => tracked.release();
          }
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: MONSTER_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },
  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of MONSTER_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'IsekaiMonsterEcologyArchetypeBase') {
        registry.registerIsekaiMonsterEcology(inst);
      } else {
        registry.registerCreatureSculpt(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c2_mon_aquifer_frostjaw_sea_serpent: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -0.468, y: 0.0, z: -2.088 }), max: Object.freeze({ x: 0.468, y: 1.032, z: 2.088 }) }) }),
  c2_mon_boss_cinder_crown_chimera_lord: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -2.5875, y: 0.0, z: -2.6625 }), max: Object.freeze({ x: 2.5875, y: 2.975, z: 2.6625 }) }) }),
  c2_mon_boss_frostspine_ironclad_behemoth: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.6875, y: 0.0, z: -2.525 }), max: Object.freeze({ x: 0.6875, y: 2.6, z: 2.525 }) }) }),
  c2_mon_boss_karst_abyss_hydra_matriarch: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.7625, y: 0.0, z: -2.2125 }), max: Object.freeze({ x: 0.7625, y: 2.25, z: 2.2125 }) }) }),
  c2_mon_boss_sunken_belfry_bronze_colossus: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -0.732, y: 0.0, z: -0.6 }), max: Object.freeze({ x: 0.732, y: 2.304, z: 0.6 }) }) }),
  c2_mon_colonial_living_plate_armor: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.432, y: 0.0, z: -0.568 }), max: Object.freeze({ x: 0.432, y: 1.824, z: 0.568 }) }) }),
  c2_mon_crimson_miasma_carrion_roc: Object.freeze({ mod: _p2Mod6, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -2.409, y: 0.0, z: -2.035 }), max: Object.freeze({ x: 2.409, y: 2.2, z: 2.035 }) }) }),
  c2_mon_golden_belfry_gargoyle_sentry: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.665, y: 0.0, z: -0.675 }), max: Object.freeze({ x: 1.665, y: 1.872, z: 0.675 }) }) }),
  c2_mon_magma_crucible_salamander: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.018, bounds: Object.freeze({ min: Object.freeze({ x: -0.513, y: 0.0, z: -1.413 }), max: Object.freeze({ x: 0.513, y: 0.756, z: 1.413 }) }) }),
  c2_mon_petrifying_crest_cockatrice: Object.freeze({ mod: _p2Mod9, creature: true, vs: 0.017, bounds: Object.freeze({ min: Object.freeze({ x: -0.9265, y: 0.0, z: -0.969 }), max: Object.freeze({ x: 0.9265, y: 1.36, z: 0.969 }) }) }),
  c2_mon_shrieking_abyss_mandrake: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.015, bounds: Object.freeze({ min: Object.freeze({ x: -0.2925, y: 0.0, z: -0.2475 }), max: Object.freeze({ x: 0.2925, y: 1.02, z: 0.2475 }) }) }),
  c2_mon_sporelight_walking_myconid_guard: Object.freeze({ mod: _p2Mod11, creature: true, vs: 0.017, bounds: Object.freeze({ min: Object.freeze({ x: -0.4335, y: 0.0, z: -0.425 }), max: Object.freeze({ x: 0.4335, y: 1.581, z: 0.425 }) }) }),
  c2_mon_stalactite_amber_gel_slime: Object.freeze({ mod: _p2Mod12, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.376, y: 0.0, z: -0.376 }), max: Object.freeze({ x: 0.376, y: 0.736, z: 0.376 }) }) }),
  c2_mon_treasure_chest_hermit_mimic: Object.freeze({ mod: _p2Mod13, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.552, y: 0.0, z: -0.464 }), max: Object.freeze({ x: 0.552, y: 0.752, z: 0.464 }) }) }),
});
import { applyBucket1CloudRepoPack } from '../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES));

export default pack;
