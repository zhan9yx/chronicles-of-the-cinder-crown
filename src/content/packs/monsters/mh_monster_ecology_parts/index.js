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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_abyss_lantern_shark.js';
import * as _p2Mod1 from './b6_p2_cragback_lizard.js';
import * as _p2Mod2 from './b6_p2_frosthorn_stag.js';
import * as _p2Mod3 from './b6_p2_gale_crest_hawk.js';
import * as _p2Mod4 from './b6_p2_gloomglow_medusa.js';
import * as _p2Mod5 from './b6_p2_goldhorn_sandwyrm.js';
import * as _p2Mod6 from './b6_p2_greywing_stonebeast.js';
import * as _p2Mod7 from './b6_p2_ironscale_pangolin.js';
import * as _p2Mod8 from './b6_p2_jadescale_waterbeast.js';
import * as _p2Mod9 from './b6_p2_magmacore_tortoise.js';
import * as _p2Mod10 from './b6_p2_mire_king_crab.js';
import * as _p2Mod11 from './b6_p2_mist_scythe_mantis.js';
import * as _p2Mod12 from './b6_p2_c6_mossback_bear.js';
import * as _p2Mod13 from './b6_p2_obsidian_boar.js';
import * as _p2Mod14 from './b6_p2_mossback_bear.js';
import * as _p2Mod15 from './b6_p2_prism_beetle.js';
import * as _p2Mod16 from './b6_p2_redhorn_aurochs.js';
import * as _p2Mod17 from './b6_p2_redscale_wyvern.js';
import * as _p2Mod18 from './b6_p2_sandstone_boa.js';
import * as _p2Mod19 from './b6_p2_shadow_strigibear.js';
import * as _p2Mod20 from './b6_p2_silversilk_spider.js';
import * as _p2Mod21 from './b6_p2_thorn_sand_scorpion.js';
import * as _p2Mod22 from './b6_p2_thunder_mane_lion.js';
import * as _p2Mod23 from './b6_p2_venomcrest_salamander.js';
import * as _p2Mod24 from './b6_p2_whitefur_snow_ape.js';
import * as _p45Mod0 from './p5r_abyss_lantern_shark.js';
import * as _p45Mod1 from './p5r_cragback_lizard.js';
import * as _p45Mod2 from './p5r_frosthorn_stag.js';
import * as _p45Mod3 from './p5r_gale_crest_hawk.js';
import * as _p45Mod4 from './p5r_gloomglow_medusa.js';
import * as _p45Mod5 from './p5r_goldhorn_sandwyrm.js';
import * as _p45Mod6 from './p5r_greywing_stonebeast.js';
import * as _p45Mod7 from './p5r_ironscale_pangolin.js';
import * as _p45Mod8 from './p5r_magmacore_tortoise.js';
import * as _p45Mod9 from './p5r_mire_king_crab.js';
import * as _p45Mod10 from './p5r_mist_scythe_mantis.js';
import * as _p45Mod11 from './p5r_prism_beetle.js';
import * as _p45Mod12 from './p5r_redhorn_aurochs.js';
import * as _p45Mod13 from './p5r_redscale_wyvern.js';
import * as _p45Mod14 from './p5r_thorn_sand_scorpion.js';
import * as _p45Mod15 from './p5r_thunder_mane_lion.js';
import * as _p45Mod16 from './p5r_venomcrest_salamander.js';
import * as _p6fMod0 from './p6f_c6_mhe_track_obsidian_boar.js';
import * as _p6fMod1 from './p6f_c6_mhe_track_sandstone_boa.js';
import * as _p6fMod2 from './p6f_c6_mhe_track_shadow_strigibear.js';
import * as _p6fMod3 from './p6f_c6_mhe_track_whitefur_snow_ape.js';
import * as _w8aMod0 from './standalone/w8_atomic_c6_mhe_track_jadescale_waterbeast.js';
import * as _w8aMod1 from './standalone/w8_atomic_c6_mhe_track_silversilk_spider.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c6_mhe_abyss_lantern_shark: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.752, y: 0.0, z: -1.696 }), max: Object.freeze({ x: 0.752, y: 1.312, z: 1.696 }) }) }),
  c6_mhe_cragback_lizard: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.605, y: 0.0, z: -1.474 }), max: Object.freeze({ x: 0.605, y: 0.814, z: 1.474 }) }) }),
  c6_mhe_frosthorn_stag: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.66, y: 0.0, z: -0.984 }), max: Object.freeze({ x: 0.66, y: 2.256, z: 0.984 }) }) }),
  c6_mhe_gale_crest_hawk: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.451, y: 0.0, z: -0.902 }), max: Object.freeze({ x: 0.451, y: 1.342, z: 0.902 }) }) }),
  c6_mhe_gloomglow_medusa: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4625, y: 0.0, z: -0.4625 }), max: Object.freeze({ x: 0.4625, y: 1.225, z: 0.4625 }) }) }),
  c6_mhe_goldhorn_sandwyrm: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.6325, y: 0.0, z: -1.702 }), max: Object.freeze({ x: 0.6325, y: 0.805, z: 1.702 }) }) }),
  c6_mhe_greywing_stonebeast: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.764, y: 0.0, z: -1.188 }), max: Object.freeze({ x: 1.764, y: 1.632, z: 1.188 }) }) }),
  c6_mhe_ironscale_pangolin: Object.freeze({ mod: _p2Mod7, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.341, y: 0.0, z: -1.056 }), max: Object.freeze({ x: 0.341, y: 0.748, z: 1.056 }) }) }),
  c6_mhe_jadescale_waterbeast: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.406, y: 0.0, z: -1.386 }), max: Object.freeze({ x: 0.406, y: 0.812, z: 1.386 }) }) }),
  c6_mhe_magmacore_tortoise: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0.0, z: -1.116 }), max: Object.freeze({ x: 0.588, y: 1.2, z: 1.116 }) }) }),
  c6_mhe_mire_king_crab: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -1.136, y: 0.0, z: -0.96 }), max: Object.freeze({ x: 1.136, y: 0.992, z: 0.96 }) }) }),
  c6_mhe_mist_scythe_mantis: Object.freeze({ mod: _p2Mod11, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.495, y: 0.0, z: -0.847 }), max: Object.freeze({ x: 0.495, y: 1.342, z: 0.847 }) }) }),
  c6_mhe_mossback_bear: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.496, y: 0.0, z: -1.072 }), max: Object.freeze({ x: 0.496, y: 1.408, z: 1.072 }) }) }),
  c6_mhe_obsidian_boar: Object.freeze({ mod: _p2Mod13, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.3045, y: 0.0, z: -0.9345 }), max: Object.freeze({ x: 0.3045, y: 1.092, z: 0.9345 }) }) }),
  c6_mhe_part_mossback_bear: Object.freeze({ mod: _p2Mod14, vs: 0.02, span: Object.freeze([45, 70, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0.0, z: -1.05 }), max: Object.freeze({ x: 0.45, y: 1.4, z: 1.05 }) }) }),
  c6_mhe_prism_beetle: Object.freeze({ mod: _p2Mod15, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.845, y: 0.0, z: -1.001 }), max: Object.freeze({ x: 0.845, y: 1.222, z: 1.001 }) }) }),
  c6_mhe_redhorn_aurochs: Object.freeze({ mod: _p2Mod16, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.6375, y: 0.0, z: -0.95 }), max: Object.freeze({ x: 0.6375, y: 1.325, z: 0.95 }) }) }),
  c6_mhe_redscale_wyvern: Object.freeze({ mod: _p2Mod17, creature: true, vs: 0.036, bounds: Object.freeze({ min: Object.freeze({ x: -1.53, y: 0.0, z: -1.728 }), max: Object.freeze({ x: 1.53, y: 1.584, z: 1.728 }) }) }),
  c6_mhe_sandstone_boa: Object.freeze({ mod: _p2Mod18, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.19, y: 0.0, z: -1.56 }), max: Object.freeze({ x: 0.19, y: 0.62, z: 1.56 }) }) }),
  c6_mhe_shadow_strigibear: Object.freeze({ mod: _p2Mod19, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.6875, y: 0.0, z: -0.9625 }), max: Object.freeze({ x: 0.6875, y: 1.6, z: 0.9625 }) }) }),
  c6_mhe_silversilk_spider: Object.freeze({ mod: _p2Mod20, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.715, y: 0.0, z: -0.682 }), max: Object.freeze({ x: 0.715, y: 0.682, z: 0.682 }) }) }),
  c6_mhe_thorn_sand_scorpion: Object.freeze({ mod: _p2Mod21, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.686, y: 0.0, z: -0.952 }), max: Object.freeze({ x: 0.686, y: 1.26, z: 0.952 }) }) }),
  c6_mhe_thunder_mane_lion: Object.freeze({ mod: _p2Mod22, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.4095, y: 0.0, z: -1.2705 }), max: Object.freeze({ x: 0.4095, y: 1.155, z: 1.2705 }) }) }),
  c6_mhe_venomcrest_salamander: Object.freeze({ mod: _p2Mod23, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0.0, z: -1.26 }), max: Object.freeze({ x: 0.588, y: 0.84, z: 1.26 }) }) }),
  c6_mhe_whitefur_snow_ape: Object.freeze({ mod: _p2Mod24, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.5875, y: 0.0, z: -0.7 }), max: Object.freeze({ x: 0.5875, y: 1.375, z: 0.7 }) }) }),
  c6_mhe_part_abyss_lantern_shark: Object.freeze({ mod: _p45Mod0, vs: 0.008, span: Object.freeze([76, 92, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.188, y: 0.0, z: -0.236 }), max: Object.freeze({ x: 0.188, y: 0.688, z: 0.236 }) }) }),
  c6_mhe_part_cragback_lizard: Object.freeze({ mod: _p45Mod1, vs: 0.0125, span: Object.freeze([50, 34, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2813, y: 0.0, z: -0.35 }), max: Object.freeze({ x: 0.2813, y: 0.4125, z: 0.35 }) }) }),
  c6_mhe_part_frosthorn_stag: Object.freeze({ mod: _p45Mod2, vs: 0.0125, span: Object.freeze([76, 70, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4562, y: 0.0, z: -0.2313 }), max: Object.freeze({ x: 0.4562, y: 0.8125, z: 0.2312 }) }) }),
  c6_mhe_part_gale_crest_hawk: Object.freeze({ mod: _p45Mod3, vs: 0.007812, span: Object.freeze([62, 76, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.1406 }), max: Object.freeze({ x: 0.168, y: 0.5469, z: 0.1406 }) }) }),
  c6_mhe_part_gloomglow_medusa: Object.freeze({ mod: _p45Mod4, vs: 0.008, span: Object.freeze([72, 90, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.228, y: 0.0, z: -0.228 }), max: Object.freeze({ x: 0.228, y: 0.664, z: 0.228 }) }) }),
  c6_mhe_part_goldhorn_sandwyrm: Object.freeze({ mod: _p45Mod5, vs: 0.0125, span: Object.freeze([44, 46, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1625, y: 0.0, z: -0.3375 }), max: Object.freeze({ x: 0.1625, y: 0.5125, z: 0.3375 }) }) }),
  c6_mhe_part_greywing_stonebeast: Object.freeze({ mod: _p45Mod6, vs: 0.0125, span: Object.freeze([80, 66, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4625, y: 0.0, z: -0.1313 }), max: Object.freeze({ x: 0.4625, y: 0.8125, z: 0.1312 }) }) }),
  c6_mhe_part_ironscale_pangolin: Object.freeze({ mod: _p45Mod7, vs: 0.007812, span: Object.freeze([62, 58, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1836, y: 0.0, z: -0.1328 }), max: Object.freeze({ x: 0.1836, y: 0.3984, z: 0.1328 }) }) }),
  c6_mhe_part_magmacore_tortoise: Object.freeze({ mod: _p45Mod8, vs: 0.008, span: Object.freeze([76, 74, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.268, y: 0.0, z: -0.284 }), max: Object.freeze({ x: 0.268, y: 0.544, z: 0.284 }) }) }),
  c6_mhe_part_mire_king_crab: Object.freeze({ mod: _p45Mod9, vs: 0.0125, span: Object.freeze([42, 38, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1563, y: 0.0, z: -0.3938 }), max: Object.freeze({ x: 0.1563, y: 0.4125, z: 0.3938 }) }) }),
  c6_mhe_part_mist_scythe_mantis: Object.freeze({ mod: _p45Mod10, vs: 0.0125, span: Object.freeze([76, 74, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3937, y: 0.0, z: -0.0813 }), max: Object.freeze({ x: 0.3937, y: 0.925, z: 0.0812 }) }) }),
  c6_mhe_part_prism_beetle: Object.freeze({ mod: _p45Mod11, vs: 0.007812, span: Object.freeze([66, 48, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1836, y: 0.0, z: -0.1914 }), max: Object.freeze({ x: 0.1836, y: 0.3281, z: 0.1914 }) }) }),
  c6_mhe_part_redhorn_aurochs: Object.freeze({ mod: _p45Mod12, vs: 0.008, span: Object.freeze([104, 74, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.372, y: 0.0, z: -0.156 }), max: Object.freeze({ x: 0.372, y: 0.552, z: 0.156 }) }) }),
  c6_mhe_part_redscale_wyvern: Object.freeze({ mod: _p45Mod13, vs: 0.0125, span: Object.freeze([50, 54, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2688, y: 0.0, z: -0.1187 }), max: Object.freeze({ x: 0.2687, y: 0.6375, z: 0.1187 }) }) }),
  c6_mhe_part_thorn_sand_scorpion: Object.freeze({ mod: _p45Mod14, vs: 0.0125, span: Object.freeze([56, 74, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1688, y: 0.0, z: -0.3875 }), max: Object.freeze({ x: 0.1688, y: 0.925, z: 0.3875 }) }) }),
  c6_mhe_part_thunder_mane_lion: Object.freeze({ mod: _p45Mod15, vs: 0.007812, span: Object.freeze([68, 60, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1992, y: 0.0, z: -0.0938 }), max: Object.freeze({ x: 0.1992, y: 0.4375, z: 0.0938 }) }) }),
  c6_mhe_part_venomcrest_salamander: Object.freeze({ mod: _p45Mod16, vs: 0.008, span: Object.freeze([86, 76, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.34, y: 0.0, z: -0.22 }), max: Object.freeze({ x: 0.34, y: 0.6, z: 0.22 }) }) }),
  c6_mhe_track_obsidian_boar: Object.freeze({ mod: _p6fMod0, vs: 0.012, span: Object.freeze([60, 38, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.318, y: 0, z: -0.318 }), max: Object.freeze({ x: 0.318, y: 0.348, z: 0.318 }) }) }),
  c6_mhe_track_sandstone_boa: Object.freeze({ mod: _p6fMod1, vs: 0.015, span: Object.freeze([62, 28, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.405, y: 0, z: -0.3 }), max: Object.freeze({ x: 0.405, y: 0.315, z: 0.3 }) }) }),
  c6_mhe_track_shadow_strigibear: Object.freeze({ mod: _p6fMod2, vs: 0.012, span: Object.freeze([58, 44, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.306, y: 0, z: -0.306 }), max: Object.freeze({ x: 0.306, y: 0.492, z: 0.306 }) }) }),
  c6_mhe_track_whitefur_snow_ape: Object.freeze({ mod: _p6fMod3, vs: 0.015, span: Object.freeze([56, 34, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3525, y: 0, z: -0.33 }), max: Object.freeze({ x: 0.3525, y: 0.42, z: 0.33 }) }) }),
  c6_mhe_track_jadescale_waterbeast: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([67, 26, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -0.67, y: 0, z: -0.67 }), max: Object.freeze({ x: 0.67, y: 0.52, z: 0.67 }) }) }),
  c6_mhe_track_silversilk_spider: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([69, 47, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0, z: -0.67 }), max: Object.freeze({ x: 0.69, y: 0.94, z: 0.67 }) }) }),
});
const _w26dBasePack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

// Wave-26D eyelessWaiver live metadata forwarding
const _w26dPatchedEntries = Object.freeze(_w26dBasePack.entries.map((e) => (e && e.id === 'c6_mhe_gloomglow_medusa' ? Object.freeze({ ...e, eyelessWaiver: true }) : e)));
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(Object.freeze({ ..._w26dBasePack, entries: _w26dPatchedEntries }));
export default pack;

