/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/index.js
 * Track C Round C6 (`pack_c6_mh_monster_ecology_parts`, Voxel V3 Full-Pack Closeout):
 * 24 Original Hunting-Ecology Monsters (`IsekaiMonsterEcologyArchetypeBase`)
 * + 24 Paired Field Tracks & Breakable/Carvable Trophy Parts (`IsekaiRelicAndGuildArtifactBase`),
 * totaling 48 V3 Mastercraft sculpted micro-voxel assets under `domain: 'monsters'`.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildMhEcologyVisual,
  makeEnvelopeBounds,
  MONSTER_SHARED_MATERIALS,
  PART_TRACK_SHARED_MATERIALS,
} from './mhVoxelMesher.js';
import { MH_MONSTER_SPECS } from './monsterSpecs.js';
import { MH_PART_AND_TRACK_SPECS } from './partAndTrackSpecs.js';
import { upgradeMhEcologyPart1Entry } from './mastercraftPart1.js';
import { upgradeMhEcologyPart2Entry } from './mastercraftPart2.js';

export { MH_MONSTER_SPECS, MH_PART_AND_TRACK_SPECS };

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

export const CANONICAL_MH_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'attack',
  'stagger',
  'defeat',
]);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function makeIconRecipe(id, azimuthDeg = 36, elevationDeg = 26) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeColliders(id, bounds, tag) {
  return Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 4,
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

function makeCreatureSockets(bounds) {
  const h = bounds.max.y;
  const frontZ = round4(bounds.max.z * 0.65);
  return Object.freeze([
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: round4(h * 0.78), z: frontZ }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'chest',
      parentBoneId: 'spine',
      position: Object.freeze({ x: 0, y: round4(h * 0.52), z: 0 }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    }),
  ]);
}

function createMhMonsterEntry(spec) {
  const cap = ASSET_BUDGETS.creature;
  const bounds = makeEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters, spec.exactBounds);
  const colliders = makeColliders(spec.id, bounds, 'mh_monster_hitbox');
  const iconRecipe = makeIconRecipe(spec.id, 38, 25);

  const budget = Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? 3,
    sharedMaterialKeys: MONSTER_SHARED_MATERIALS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: makeCreatureSockets(bounds),
    colliders,
    plainNamingVerified: true,
    animateStates: CANONICAL_MH_ANIMATE_STATES,
  });

  const ecologyMeta = Object.freeze({
    monsterSlug: spec.monsterSlug,
    threatRank: spec.threatRank,
    habitatBiome: spec.habitatBiome,
    breakableParts: Object.freeze([...spec.breakableParts]),
    weaknessDamageType: spec.weaknessDamageType,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: 'monsters',
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    creatureMeta,
    ecologyMeta,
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
        magicStoneTier: spec.threatRank,
        ecologicalWeaknesses: [
          {
            id: `${spec.id}_weakness`,
            mechanismType: 'part_break_counter',
            triggerTags: [spec.weaknessDamageType],
            requiredToolOrElement: spec.weaknessDamageType,
            damageMultiplier: 1.45,
            preservesIntactIngredients: true,
            effectSummaryZh: spec.lore,
          },
        ],
        culinaryAnatomyParts: spec.breakableParts.map((partKey, idx) => ({
          partId: `${spec.id}_part_${idx + 1}`,
          nameZh: spec.name,
          ingredientId: `${spec.monsterSlug}_${partKey}`,
          anatomicalRegion: partKey,
          baseYield: 1,
          maxYield: 2,
          minDissectionDc: 11,
        })),
        buildRigFn(materials, _vs, variantSeed = 0) {
          return buildMhEcologyVisual(spec, {
            sharedMaterials: materials || undefined,
            variantSeed,
          });
        },
      });
      inst.ecologyMeta = ecologyMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildMhEcologyVisual(spec, ctx);
    },
  });
}

function createMhPartOrTrackEntry(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const bounds = makeEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters, spec.exactBounds);
  const colliders = makeColliders(
    spec.id,
    bounds,
    spec.partKind === 'field_track' ? 'mh_field_track_hitbox' : 'mh_carvable_trophy_hitbox'
  );
  const iconRecipe = makeIconRecipe(spec.id, 34, 28);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? 2,
    sharedMaterialKeys: PART_TRACK_SHARED_MATERIALS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const partMeta = Object.freeze({
    monsterSlug: spec.monsterSlug,
    partKind: spec.partKind,
    craftUsage: spec.craftUsage,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'monsters',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    partMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: spec.partKind === 'field_track' ? 'unidentified_relic' : 'monster_magic_core',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 11,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
          suspiciousAuraHintZh: '残留鲜明魔物生态痕迹',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: spec.requiredGuildPlateRank === 'A' ? 'epic' : 'rare',
          trueStats: {
            monsterSlug: spec.monsterSlug,
            partKind: spec.partKind,
            craftUsage: spec.craftUsage,
          },
        },
      });
      inst.partMeta = partMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildMhEcologyVisual(spec, ctx);
    },
  });
}

const ALL_ENTRIES = Object.freeze([
  ...MH_MONSTER_SPECS.map((spec) => upgradeMhEcologyPart2Entry(createMhMonsterEntry(spec))),
  ...MH_PART_AND_TRACK_SPECS.map((spec) => upgradeMhEcologyPart1Entry(createMhPartOrTrackEntry(spec))),
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_mh_monster_ecology_parts',
  packVersion: '1.0.0',
  domain: 'monsters',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'IsekaiMonsterEcologyArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope = null) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: 'pack_c6_mh_monster_ecology_parts',
      entries: ALL_ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'IsekaiMonsterEcologyArchetypeBase') {
        registry.registerIsekaiMonsterEcology(inst);
      } else {
        registry.registerIsekaiRelicOrArtifact(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
