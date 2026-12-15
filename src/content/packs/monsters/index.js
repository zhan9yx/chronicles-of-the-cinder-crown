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
  computeMonsterSteppedBounds,
} from './articulatedMonsterMesher.js';
import { MONSTER_SCULPT_SPECS } from './monsterSculpts.js';
import { upgradeIsekaiEcologyMonsterEntry } from './mastercraftPart1.js';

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
  const bounds = computeMonsterSteppedBounds(spec, spec.voxelSizeMeters);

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

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_monsters_isekai_ecology',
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
    const instances = MONSTER_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedRecord = Object.freeze({
      packId: 'pack_c2_monsters_isekai_ecology',
      entries: MONSTER_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
      },
    });
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => loadedRecord.dispose());
    }
    return loadedRecord;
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

export default pack;
