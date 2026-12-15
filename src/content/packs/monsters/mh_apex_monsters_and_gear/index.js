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
import { ungulateOrDrake } from '../../../../core/VoxelV3Anatomy.js';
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
import { APEX_MONSTER_SPECS, APEX_MONSTER_V3_BUILDERS } from './apexMonsterSpecs.js';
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

export const pack = Object.freeze({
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

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c7_apex_frostwing_icedrake') return upgrade(entry, (id, ctx) => ungulateOrDrake(id, ctx, true), 0.032, [271, 87, 258]);
  const spans = {
    c7_apex_icecrown_mammoth: [69, 117, 201],
    c7_apex_avalanche_sabertooth: [43, 75, 190],
    c7_apex_sandstorm_hornwhale: [155, 55, 264],
    c7_apex_goldplate_scorpking: [111, 112, 159],
    c7_apex_redsand_frilldrake: [133, 86, 205],
    c7_apex_riptide_seawyrm: [115, 87, 235],
    c7_apex_ironbeak_hammershark: [141, 86, 197],
  };
  const v3 = APEX_MONSTER_V3_BUILDERS[entry.id];
  if (v3) return upgrade(entry, v3.build, v3.vs, spans[entry.id]);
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
