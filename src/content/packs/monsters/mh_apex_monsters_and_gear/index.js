/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/index.js
 * Wave 7 Round C7 — Agent 9 (`pack_c7_mh_apex_monsters_and_gear`):
 * 16 Apex Hunting Monster Families across 5 Extreme Ecological Zones:
 * - 16 Apex Monsters (`category: 'creature'`, `IsekaiMonsterEcologyArchetypeBase`)
 * - 16 Breakable Trophy Parts (`category: 'relic'`, `IsekaiRelicAndGuildArtifactBase`)
 * - 16 Monster-Material Forged Weapons & Route-C Hybrid-Ready Armors
 *   (10 `weapon_tool` + 6 `garment`, `IsekaiRelicAndGuildArtifactBase`)
 * Total: 48 grounded micro-voxel assets under `domain: 'monsters'`.
 */

import { upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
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
import { APEX_GEAR_SPECS } from './apexGearSpecs.js';
import {
  APEX_MONSTER_SPECS,
  APEX_MONSTER_V3_BUILDERS,
  APEX_W02_PART1_DESCRIPTORS,
} from './apexMonsterSpecs.js';
import { APEX_PART_SPECS, APEX_PART_V3_BUILDERS } from './apexPartSpecs.js';
import {
  buildApexAssetVisual,
  makeApexEnvelopeBounds,
  resolveSharedMaterialsForCategory,
} from './apexVoxelMesher.js';
import {
  upgradeApexPart2GearEntry,
  upgradeApexPart2MonsterEntry,
} from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_ashplume_firebird.js';
import * as _p2Mod1 from './b6_p2_avalanche_sabertooth.js';
import * as _p2Mod2 from './b6_p2_blacksteel_taildrake.js';
import * as _p2Mod3 from './b6_p2_brimstone_twinsalamander.js';
import * as _p2Mod4 from './b6_p2_coralback_seaturtle.js';
import * as _p2Mod5 from './b6_p2_crystalcluster_blinddrake.js';
import * as _p2Mod6 from './b6_p2_darkmagnet_armorrhino.js';
import * as _p2Mod7 from './b6_p2_frostwing_icedrake.js';
import * as _p2Mod8 from './b6_p2_gloomfungus_scythebug.js';
import * as _p2Mod9 from './b6_p2_icecrown_mammoth.js';
import * as _p2Mod10 from './b6_p2_ironbeak_hammershark.js';
import * as _p2Mod11 from './b6_p2_magmacrown_tyrant.js';
import * as _p2Mod12 from './b6_p2_redsand_frilldrake.js';
import * as _p2Mod13 from './b6_p2_riptide_seawyrm.js';
import * as _p2Mod14 from './b6_p2_sandstorm_hornwhale.js';
import * as _p3Mod0 from './p3f_goldplate_scorpking.js';
import * as _p45Mod0 from './p5r_avalanche_sabertooth.js';
import * as _p45Mod1 from './p5r_blacksteel_taildrake.js';
import * as _p45Mod2 from './p5r_brimstone_twinsalamander.js';
import * as _p45Mod3 from './p5r_coralback_seaturtle.js';
import * as _p45Mod4 from './p5r_crystalcluster_blinddrake.js';
import * as _p45Mod5 from './p5r_darkmagnet_armorrhino.js';
import * as _p45Mod6 from './p5r_frostwing_icedrake.js';
import * as _p45Mod7 from './p5r_gloomfungus_scythebug.js';
import * as _p45Mod8 from './p5r_goldplate_scorpking.js';
import * as _p45Mod9 from './p5r_icecrown_mammoth.js';
import * as _p45Mod10 from './p5r_ironbeak_hammershark.js';
import * as _p45Mod11 from './p5r_magmacrown_tyrant.js';
import * as _p45Mod12 from './p5r_redsand_frilldrake.js';
import * as _p45Mod13 from './p5r_sandstorm_hornwhale.js';
import * as _p4wMod0 from './p4w_gear_avalanche_sabertooth.js';
import * as _p4wMod1 from './p4w_gear_blacksteel_taildrake.js';
import * as _p4wMod2 from './p4w_gear_brimstone_twinsalamander.js';
import * as _p4wMod3 from './p4w_gear_darkmagnet_armorrhino.js';
import * as _p4wMod4 from './p4w_gear_frostwing_icedrake.js';
import * as _p4wMod5 from './p4w_gear_goldplate_scorpking.js';
import * as _p4wMod6 from './p4w_gear_icecrown_mammoth.js';
import * as _p4wMod7 from './p4w_gear_ironbeak_hammershark.js';
import * as _p4wMod8 from './p4w_gear_riptide_seawyrm.js';
import * as _p4wMod9 from './p4w_gear_sandstorm_hornwhale.js';
import * as _w8aMod0 from './standalone/w8_atomic_c7_apex_part_ashplume_firebird.js';
import * as _w8aMod1 from './standalone/w8_atomic_c7_apex_part_riptide_seawyrm.js';

export { APEX_MONSTER_SPECS, APEX_PART_SPECS, APEX_GEAR_SPECS };

export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';

export const FIVE_EXTREME_HABITAT_ZONES = Object.freeze([
  'tundra_permafrost',
  'great_sand_sea',
  'abyssal_storm_sea',
  'volcanic_magma_rift',
  'subterranean_gloom_cavern',
]);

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

export const CANONICAL_APEX_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'enrage_telegraph',
  'apex_attack',
  'part_break_stagger',
  'defeat',
]);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function makeIdentityQuat() {
  return Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
}

function makeUnitScale() {
  return Object.freeze({ x: 1, y: 1, z: 1 });
}

function makeSocketTransform(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    rotation: makeIdentityQuat(),
    scale: makeUnitScale(),
    inheritScale: false,
  });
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
    cameraFramingRatio: 0.85,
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

function makeBudget(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const sharedMaterialKeys = resolveSharedMaterialsForCategory(spec.category);
  return Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: sharedMaterialKeys.length,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });
}

function createApexMonsterEntry(spec) {
  const bounds = spec.bounds || makeApexEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters);
  const colliders = makeColliders(spec.id, bounds, 'apex_monster_hitbox');
  const iconRecipe = makeIconRecipe(spec.id, 38, 25);
  const budget = makeBudget(spec);

  const breakablePartId = `c7_apex_part_${spec.apexFamilySlug}`;
  const forgedGearId = `c7_apex_gear_${spec.apexFamilySlug}`;

  const apexEcologyMeta = Object.freeze({
    apexFamilySlug: spec.apexFamilySlug,
    habitatZone: spec.habitatZone,
    threatTier: spec.threatTier,
    breakablePartId,
    forgedGearId,
  });

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: Object.freeze([
      makeSocketTransform('head', 'head', 0, bounds.max.y * 0.78, bounds.max.z * 0.66),
      makeSocketTransform('chest', 'chest', 0, bounds.max.y * 0.52, 0),
    ]),
    colliders,
    plainNamingVerified: true,
    animateStates: CANONICAL_APEX_ANIMATE_STATES,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey: `pack.c7.monsters.${spec.id}.name`,
    i18nLoreKey: `pack.c7.monsters.${spec.id}.lore`,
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
    apexEcologyMeta,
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
        magicStoneTier: spec.threatTier,
        ecologicalWeaknesses: [
          {
            id: `${spec.id}_part_break_weakness`,
            mechanismType: 'apex_part_break_counter',
            triggerTags: [spec.weaknessDamageType],
            requiredToolOrElement: spec.weaknessDamageType,
            damageMultiplier: 1.5,
            preservesIntactIngredients: true,
            effectSummaryZh: spec.lore,
          },
        ],
        culinaryAnatomyParts: [
          {
            partId: breakablePartId,
            nameZh: spec.name,
            ingredientId: breakablePartId,
            anatomicalRegion: 'breakable_apex_organ',
            baseYield: 1,
            maxYield: 2,
            minDissectionDc: 13,
          },
        ],
        buildRigFn(materials, _vs, variantSeed = 0) {
          return buildApexAssetVisual(spec, {
            sharedMaterials: materials || undefined,
            variantSeed,
          });
        },
      });
      inst.apexEcologyMeta = apexEcologyMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildApexAssetVisual(spec, ctx);
    },
  });
}

function createApexPartEntry(spec) {
  const bounds = spec.bounds || makeApexEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters);
  const colliders = makeColliders(spec.id, bounds, 'apex_breakable_part_hitbox');
  const iconRecipe = makeIconRecipe(spec.id, 34, 28);
  const budget = makeBudget(spec);

  const breakablePartMeta = Object.freeze({
    apexFamilySlug: spec.apexFamilySlug,
    partSlot: spec.partSlot,
    breakDamageType: spec.breakDamageType,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey: `pack.c7.monsters.${spec.id}.name`,
    i18nLoreKey: `pack.c7.monsters.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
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
    breakablePartMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'monster_magic_core',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'rare',
          suspiciousAuraHintZh: '蕴含大型狩猎魔物部位活性',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'epic',
          trueStats: {
            apexFamilySlug: spec.apexFamilySlug,
            partSlot: spec.partSlot,
            breakDamageType: spec.breakDamageType,
          },
        },
      });
      inst.breakablePartMeta = breakablePartMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildApexAssetVisual(spec, ctx);
    },
  });
}

function createApexGearEntry(spec) {
  const bounds = spec.bounds || makeApexEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters);
  const colliders = makeColliders(
    spec.id,
    bounds,
    spec.category === 'garment' ? 'apex_forged_garment_hitbox' : 'apex_forged_weapon_hitbox'
  );
  const iconRecipe = makeIconRecipe(spec.id, 35, 24);
  const budget = makeBudget(spec);

  const sourcePartId = `c7_apex_part_${spec.apexFamilySlug}`;
  const apexForgeMeta = Object.freeze({
    apexFamilySlug: spec.apexFamilySlug,
    sourcePartId,
    gearRole: spec.gearRole,
  });

  const buyPrice = spec.requiredGuildPlateRank === 'SS' ? 1480 : spec.requiredGuildPlateRank === 'S' ? 960 : 620;
  const sellPrice = Math.round(buyPrice * 0.65);
  const enchantmentBonus = spec.requiredGuildPlateRank === 'SS' ? 3 : 2;

  const equipmentMeta = Object.freeze({
    apexFamilySlug: spec.apexFamilySlug,
    sourcePartId,
    gearRole: spec.gearRole,
    enchantmentBonus,
    buyPrice,
    sellPrice,
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
  });

  let garmentMeta = undefined;
  let hybridRenderHints = undefined;
  let attachmentProfile = undefined;
  let gripSockets = undefined;

  if (spec.category === 'garment') {
    const gs = spec.garmentSpec;
    const clearanceByRegion = {};
    for (const region of gs.bodyMask) {
      clearanceByRegion[region] = gs.shellOffsetMeters;
    }
    garmentMeta = Object.freeze({
      slot: gs.slot,
      shellLayer: gs.shellLayer,
      shellOffsetMeters: gs.shellOffsetMeters,
      bodyMask: Object.freeze([...gs.bodyMask]),
      requiredBones: Object.freeze([...gs.requiredBones]),
      clearanceByRegion: Object.freeze(clearanceByRegion),
      incompatibleTags: Object.freeze([]),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      defaultPrimaryDyeId: gs.defaultPrimaryDyeId,
      defaultSecondaryDyeId: gs.defaultSecondaryDyeId,
      collectionId: 'c7_mh_apex_forged_armor',
      acquisitionChannels: Object.freeze(['monster_part_forge']),
      iconRecipe,
    });
    hybridRenderHints = gs.hybridRenderHints;
  } else {
    const primaryGrip = makeSocketTransform(
      `${spec.id}_grip_primary`,
      spec.handedness === 'off_hand_shield' ? 'forearm.L' : 'hand.R',
      0,
      bounds.max.y * 0.24,
      0
    );
    const stowGrip = makeSocketTransform(
      `${spec.id}_grip_stow`,
      'back.high',
      0,
      bounds.max.y * 0.5,
      -0.06
    );
    const secondaryGrip = makeSocketTransform(
      `${spec.id}_grip_secondary`,
      'hand.L',
      0,
      bounds.max.y * 0.36,
      0
    );
    attachmentProfile = Object.freeze({
      handedness: spec.handedness,
      primaryGrip,
      secondaryGrip,
      stowGrip,
    });
    gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
  }

  const descriptor = {
    id: spec.id,
    i18nKey: `pack.c7.monsters.${spec.id}.name`,
    i18nLoreKey: `pack.c7.monsters.${spec.id}.lore`,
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
    apexForgeMeta,
    equipmentMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.requiredGuildPlateRank,
        appraisalDifficultyDc: 14,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'rare',
          suspiciousAuraHintZh: '散发大型魔物素材锻打后的锋芒',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: spec.requiredGuildPlateRank === 'SS' ? 'legendary' : 'epic',
          trueStats: {
            apexFamilySlug: spec.apexFamilySlug,
            sourcePartId,
            gearRole: spec.gearRole,
            enchantmentBonus,
            buyPrice,
            sellPrice,
          },
        },
      });
      inst.apexForgeMeta = apexForgeMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildApexAssetVisual(spec, ctx);
    },
  };

  if (garmentMeta) {
    descriptor.garmentMeta = garmentMeta;
    descriptor.hybridRenderHints = hybridRenderHints;
  } else {
    descriptor.attachmentProfile = attachmentProfile;
    descriptor.gripSockets = gripSockets;
  }

  return Object.freeze(descriptor);
}

export const APEX_MONSTER_ENTRIES = Object.freeze(
  APEX_MONSTER_SPECS.map(createApexMonsterEntry)
    .map(masterEntry)
    .map(upgradeApexPart2MonsterEntry)
);
export const APEX_PART_ENTRIES = Object.freeze(APEX_PART_SPECS.map(createApexPartEntry).map(masterPartEntry));
export const APEX_GEAR_ENTRIES = Object.freeze(
  APEX_GEAR_SPECS.map(createApexGearEntry).map(upgradeApexPart2GearEntry)
);

const ALL_ENTRIES = Object.freeze([
  ...APEX_MONSTER_ENTRIES,
  ...APEX_PART_ENTRIES,
  ...APEX_GEAR_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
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
      packId: PACK_ID,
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
  c7_apex_ashplume_firebird: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -1.872, y: 0.0, z: -1.488 }), max: Object.freeze({ x: 1.872, y: 1.472, z: 1.488 }) }) }),
  c7_apex_avalanche_sabertooth: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.5, y: 0.0, z: -1.55 }), max: Object.freeze({ x: 0.5, y: 1.4, z: 1.55 }) }) }),
  c7_apex_blacksteel_taildrake: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.042, bounds: Object.freeze({ min: Object.freeze({ x: -0.693, y: 0.0, z: -2.31 }), max: Object.freeze({ x: 0.693, y: 2.394, z: 2.31 }) }) }),
  c7_apex_brimstone_twinsalamander: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -0.533, y: 0.0, z: -1.469 }), max: Object.freeze({ x: 0.533, y: 0.728, z: 1.469 }) }) }),
  c7_apex_coralback_seaturtle: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.036, bounds: Object.freeze({ min: Object.freeze({ x: -1.278, y: 0.0, z: -1.386 }), max: Object.freeze({ x: 1.278, y: 1.404, z: 1.386 }) }) }),
  c7_apex_crystalcluster_blinddrake: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.026, bounds: Object.freeze({ min: Object.freeze({ x: -2.145, y: 0.0, z: -2.015 }), max: Object.freeze({ x: 2.145, y: 1.534, z: 2.015 }) }) }),
  c7_apex_darkmagnet_armorrhino: Object.freeze({ mod: _p2Mod6, creature: true, vs: 0.042, bounds: Object.freeze({ min: Object.freeze({ x: -0.735, y: 0.0, z: -1.827 }), max: Object.freeze({ x: 0.735, y: 2.31, z: 1.827 }) }) }),
  c7_apex_frostwing_icedrake: Object.freeze({ mod: _p2Mod7, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -1.946, y: 0.0, z: -1.596 }), max: Object.freeze({ x: 1.946, y: 1.232, z: 1.596 }) }) }),
  c7_apex_gloomfungus_scythebug: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.03, bounds: Object.freeze({ min: Object.freeze({ x: -0.705, y: 0.0, z: -1.35 }), max: Object.freeze({ x: 0.705, y: 1.14, z: 1.35 }) }) }),
  c7_apex_icecrown_mammoth: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.752, y: 0.0, z: -1.76 }), max: Object.freeze({ x: 0.752, y: 2.528, z: 1.76 }) }) }),
  c7_apex_ironbeak_hammershark: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.036, bounds: Object.freeze({ min: Object.freeze({ x: -1.206, y: 0.0, z: -2.178 }), max: Object.freeze({ x: 1.206, y: 1.8, z: 2.178 }) }) }),
  c7_apex_magmacrown_tyrant: Object.freeze({ mod: _p2Mod11, creature: true, vs: 0.03, bounds: Object.freeze({ min: Object.freeze({ x: -0.495, y: 0.0, z: -1.935 }), max: Object.freeze({ x: 0.495, y: 1.83, z: 1.935 }) }) }),
  c7_apex_redsand_frilldrake: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.848, y: 0.0, z: -1.92 }), max: Object.freeze({ x: 0.848, y: 1.44, z: 1.92 }) }) }),
  c7_apex_riptide_seawyrm: Object.freeze({ mod: _p2Mod13, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.742, y: 0.0, z: -2.436 }), max: Object.freeze({ x: 0.742, y: 1.344, z: 2.436 }) }) }),
  c7_apex_sandstorm_hornwhale: Object.freeze({ mod: _p2Mod14, creature: true, vs: 0.042, bounds: Object.freeze({ min: Object.freeze({ x: -1.575, y: 0.0, z: -3.129 }), max: Object.freeze({ x: 1.575, y: 1.386, z: 3.129 }) }) }),
  c7_apex_goldplate_scorpking: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.03, bounds: Object.freeze({ min: Object.freeze({ x: -0.975, y: 0.0, z: -1.32 }), max: Object.freeze({ x: 0.975, y: 1.98, z: 1.32 }) }) }),
  c7_apex_part_avalanche_sabertooth: Object.freeze({ mod: _p45Mod0, vs: 0.0125, span: Object.freeze([68, 72, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3688, y: 0.0, z: -0.225 }), max: Object.freeze({ x: 0.3688, y: 0.9, z: 0.225 }) }) }),
  c7_apex_part_blacksteel_taildrake: Object.freeze({ mod: _p45Mod1, vs: 0.007812, span: Object.freeze([76, 44, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2578, y: 0.0, z: -0.1133 }), max: Object.freeze({ x: 0.2578, y: 0.2656, z: 0.1133 }) }) }),
  c7_apex_part_brimstone_twinsalamander: Object.freeze({ mod: _p45Mod2, vs: 0.008, span: Object.freeze([94, 82, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.348, y: 0.0, z: -0.144 }), max: Object.freeze({ x: 0.348, y: 0.592, z: 0.144 }) }) }),
  c7_apex_part_coralback_seaturtle: Object.freeze({ mod: _p45Mod3, vs: 0.0125, span: Object.freeze([56, 44, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3187, y: 0.0, z: -0.3563 }), max: Object.freeze({ x: 0.3188, y: 0.5, z: 0.3563 }) }) }),
  c7_apex_part_crystalcluster_blinddrake: Object.freeze({ mod: _p45Mod4, vs: 0.0125, span: Object.freeze([72, 72, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3875, y: 0.0, z: -0.2813 }), max: Object.freeze({ x: 0.3875, y: 0.8, z: 0.2813 }) }) }),
  c7_apex_part_darkmagnet_armorrhino: Object.freeze({ mod: _p45Mod5, vs: 0.007812, span: Object.freeze([56, 60, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1836, y: 0.0, z: -0.1719 }), max: Object.freeze({ x: 0.1836, y: 0.4375, z: 0.1719 }) }) }),
  c7_apex_part_frostwing_icedrake: Object.freeze({ mod: _p45Mod6, vs: 0.008, span: Object.freeze([104, 92, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.404, y: 0.0, z: -0.1 }), max: Object.freeze({ x: 0.404, y: 0.704, z: 0.1 }) }) }),
  c7_apex_part_gloomfungus_scythebug: Object.freeze({ mod: _p45Mod7, vs: 0.0125, span: Object.freeze([52, 48, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1625, y: 0.0, z: -0.35 }), max: Object.freeze({ x: 0.1625, y: 0.525, z: 0.35 }) }) }),
  c7_apex_part_goldplate_scorpking: Object.freeze({ mod: _p45Mod8, vs: 0.0125, span: Object.freeze([68, 74, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3125, y: 0.0, z: -0.1938 }), max: Object.freeze({ x: 0.3125, y: 0.9, z: 0.1938 }) }) }),
  c7_apex_part_icecrown_mammoth: Object.freeze({ mod: _p45Mod9, vs: 0.007812, span: Object.freeze([68, 60, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2539, y: 0.0, z: -0.1445 }), max: Object.freeze({ x: 0.2539, y: 0.4375, z: 0.1445 }) }) }),
  c7_apex_part_ironbeak_hammershark: Object.freeze({ mod: _p45Mod10, vs: 0.008, span: Object.freeze([104, 68, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.396, y: 0.0, z: -0.248 }), max: Object.freeze({ x: 0.396, y: 0.448, z: 0.248 }) }) }),
  c7_apex_part_magmacrown_tyrant: Object.freeze({ mod: _p45Mod11, vs: 0.0125, span: Object.freeze([62, 54, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3875, y: 0.0, z: -0.2313 }), max: Object.freeze({ x: 0.3875, y: 0.625, z: 0.2312 }) }) }),
  c7_apex_part_redsand_frilldrake: Object.freeze({ mod: _p45Mod12, vs: 0.0125, span: Object.freeze([84, 66, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4813, y: 0.0, z: -0.1312 }), max: Object.freeze({ x: 0.4812, y: 0.7875, z: 0.1313 }) }) }),
  c7_apex_part_sandstorm_hornwhale: Object.freeze({ mod: _p45Mod13, vs: 0.007812, span: Object.freeze([76, 46, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2539, y: 0.0, z: -0.0977 }), max: Object.freeze({ x: 0.2539, y: 0.3125, z: 0.0977 }) }) }),
  c7_apex_gear_avalanche_sabertooth: Object.freeze({ mod: _p4wMod0, vs: 0.0125, span: Object.freeze([56, 76, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1187, y: 0, z: -0.0625 }), max: Object.freeze({ x: 0.1188, y: 0.8, z: 0.0625 }) }) }),
  c7_apex_gear_blacksteel_taildrake: Object.freeze({ mod: _p4wMod1, vs: 0.0125, span: Object.freeze([42, 126, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2188, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2188, y: 1.55, z: 0.0688 }) }) }),
  c7_apex_gear_brimstone_twinsalamander: Object.freeze({ mod: _p4wMod2, vs: 0.015625, span: Object.freeze([42, 110, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2734, y: 0, z: -0.0703 }), max: Object.freeze({ x: 0.2734, y: 1.6563, z: 0.0703 }) }) }),
  c7_apex_gear_darkmagnet_armorrhino: Object.freeze({ mod: _p4wMod3, vs: 0.015625, span: Object.freeze([52, 24, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3672, y: 0, z: -0.4844 }), max: Object.freeze({ x: 0.3672, y: 0.3125, z: 0.4844 }) }) }),
  c7_apex_gear_frostwing_icedrake: Object.freeze({ mod: _p4wMod4, vs: 0.0125, span: Object.freeze([42, 120, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0, z: -0.0562 }), max: Object.freeze({ x: 0.125, y: 1.4375, z: 0.0562 }) }) }),
  c7_apex_gear_goldplate_scorpking: Object.freeze({ mod: _p4wMod5, vs: 0.015625, span: Object.freeze([52, 82, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3984, y: 0, z: -0.1406 }), max: Object.freeze({ x: 0.3984, y: 1.25, z: 0.1406 }) }) }),
  c7_apex_gear_icecrown_mammoth: Object.freeze({ mod: _p4wMod6, vs: 0.015625, span: Object.freeze([48, 92, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3359, y: 0, z: -0.1016 }), max: Object.freeze({ x: 0.3359, y: 1.375, z: 0.1016 }) }) }),
  c7_apex_gear_ironbeak_hammershark: Object.freeze({ mod: _p4wMod7, vs: 0.015625, span: Object.freeze([52, 94, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3359, y: 0, z: -0.1016 }), max: Object.freeze({ x: 0.3359, y: 1.4063, z: 0.1016 }) }) }),
  c7_apex_gear_riptide_seawyrm: Object.freeze({ mod: _p4wMod8, vs: 0.0125, span: Object.freeze([24, 114, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0687, y: 0, z: -0.2 }), max: Object.freeze({ x: 0.0688, y: 1.375, z: 0.2 }) }) }),
  c7_apex_gear_sandstorm_hornwhale: Object.freeze({ mod: _p4wMod9, vs: 0.015625, span: Object.freeze([30, 114, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1953, y: 0, z: -0.1953 }), max: Object.freeze({ x: 0.1953, y: 1.75, z: 0.1953 }) }) }),
  c7_apex_part_ashplume_firebird: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([44, 69, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.44, y: 0, z: -0.37 }), max: Object.freeze({ x: 0.44, y: 1.38, z: 0.37 }) }) }),
  c7_apex_part_riptide_seawyrm: Object.freeze({ mod: _w8aMod1, vs: 0.01, span: Object.freeze([56, 74, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.28, y: 0, z: -0.2 }), max: Object.freeze({ x: 0.28, y: 0.74, z: 0.2 }) }) }),
});
import { applyWave11cV2Pack } from '../../wardrobe/wave11c_v2/wire.js';
import * as _w11cMod0 from '../../wardrobe/wave11c_v2/c7_apex_gear_gloomfungus_scythebug.js';
import * as _w11cMod1 from '../../wardrobe/wave11c_v2/c7_apex_gear_magmacrown_tyrant.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c7_apex_gear_gloomfungus_scythebug: _w11cMod0,
  c7_apex_gear_magmacrown_tyrant: _w11cMod1,
});
import { applyWave15aV2Pack } from '../../wardrobe/wave15a_v2/wire.js';
import * as _w15aMod0 from '../../wardrobe/wave15a_v2/c7_apex_gear_ashplume_firebird.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c7_apex_gear_ashplume_firebird: _w15aMod0,
});
import { applyWave15bV2Pack } from '../../wardrobe/wave15b_v2/wire.js';
import * as _w15bMod0 from '../../wardrobe/wave15b_v2/c7_apex_gear_redsand_frilldrake.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c7_apex_gear_redsand_frilldrake: _w15bMod0,
});
import { applyWave15cV2Pack } from '../../wardrobe/wave15c_v2/wire.js';
import * as _w15cMod0 from '../../wardrobe/wave15c_v2/c7_apex_gear_coralback_seaturtle.js';
import * as _w15cMod1 from '../../wardrobe/wave15c_v2/c7_apex_gear_crystalcluster_blinddrake.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c7_apex_gear_coralback_seaturtle: _w15cMod0,
  c7_apex_gear_crystalcluster_blinddrake: _w15cMod1,
});
const _w26dBasePack = applyWave15cV2Pack(
  applyWave15bV2Pack(
  applyWave15aV2Pack(
  applyWave11cV2Pack(
    applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
    _WAVE11C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
);

// Wave-26D eyelessWaiver live metadata forwarding
const _w26dPatchedEntries = Object.freeze(_w26dBasePack.entries.map((e) => (e && e.id === 'c7_apex_crystalcluster_blinddrake' ? Object.freeze({ ...e, eyelessWaiver: true }) : e)));
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(Object.freeze({ ..._w26dBasePack, entries: _w26dPatchedEntries }));
export default pack;

function masterEntry(entry) {
  const spans = {
    c7_apex_frostwing_icedrake: [179, 110, 225],
    c7_apex_icecrown_mammoth: [55, 98, 165],
    c7_apex_avalanche_sabertooth: [43, 75, 190],
    c7_apex_sandstorm_hornwhale: [155, 55, 264],
    c7_apex_goldplate_scorpking: [111, 112, 159],
    c7_apex_redsand_frilldrake: [133, 86, 205],
    c7_apex_riptide_seawyrm: [107, 87, 235],
    c7_apex_ironbeak_hammershark: [139, 86, 203],
  };
  const v3 = APEX_MONSTER_V3_BUILDERS[entry.id];
  if (v3) {
    return upgrade(
      entry,
      v3.build,
      v3.vs,
      spans[entry.id],
      APEX_W02_PART1_DESCRIPTORS[entry.id] ?? {}
    );
  }
  return entry;
}

function masterPartEntry(entry) {
  const spans = {
    c7_apex_part_icecrown_mammoth: [49, 103, 50],
    c7_apex_part_frostwing_icedrake: [75, 96, 35],
    c7_apex_part_avalanche_sabertooth: [51, 97, 41],
    c7_apex_part_sandstorm_hornwhale: [47, 122, 47],
    c7_apex_part_goldplate_scorpking: [49, 82, 72],
    c7_apex_part_redsand_frilldrake: [75, 87, 35],
    c7_apex_part_riptide_seawyrm: [61, 94, 41],
    c7_apex_part_ironbeak_hammershark: [99, 59, 41],
    c7_apex_part_coralback_seaturtle: [59, 86, 63],
    c7_apex_part_magmacrown_tyrant: [71, 90, 47],
    c7_apex_part_ashplume_firebird: [75, 116, 37],
    c7_apex_part_blacksteel_taildrake: [59, 59, 70],
    c7_apex_part_brimstone_twinsalamander: [53, 85, 43],
    c7_apex_part_crystalcluster_blinddrake: [52, 96, 48],
    c7_apex_part_gloomfungus_scythebug: [68, 94, 43],
    c7_apex_part_darkmagnet_armorrhino: [63, 93, 45],
  };
  const v3 = APEX_PART_V3_BUILDERS[entry.id];
  if (v3) return upgrade(entry, v3.build, v3.vs, spans[entry.id]);
  return entry;
}

