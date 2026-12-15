/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/index.js
 * Wave 8 Round C8 — Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`, Voxel V3 Wave 16 Carbon-03 48/48 Full Pack):
 * 16 Subspecies & Endgame Original Ecological Monster Triads (48 V3 Mastercraft sculpted assets):
 * - 16 Subspecies / High-Rank Monsters (`category: 'creature'`, `IsekaiMonsterEcologyArchetypeBase`)
 * - 16 Rare Part Drops (`category: 'relic'`, `IsekaiRelicAndGuildArtifactBase`)
 * - 16 Bespoke Endgame Monster Weapons & Route C v2 Soft-Cloth Armors
 *   (10 `weapon_tool` + 6 `garment`, `IsekaiRelicAndGuildArtifactBase`)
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
import { ENDGAME_GEAR_SPECS } from './endgameGearSpecs.js';
import { ENDGAME_MONSTER_SPECS } from './endgameMonsterSpecs.js';
import { ENDGAME_PART_SPECS } from './endgamePartSpecs.js';
import { upgradePart1EndgameEntry } from './mastercraftPart1.js';
import { MASTER, upgradePart2EndgameEntry } from './mastercraftPart2.js';
import {
  buildEndgameAssetVisual,
  makeEndgameEnvelopeBounds,
  resolveEndgameMaterials,
} from './endgameVoxelMesher.js';

export { ENDGAME_MONSTER_SPECS, ENDGAME_PART_SPECS, ENDGAME_GEAR_SPECS };

export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';

export const ALLOWED_VARIANT_CLASSIFICATIONS = Object.freeze([
  'elemental_subspecies',
  'elder_deviant',
  'abyssal_apex',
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

export const CANONICAL_ENDGAME_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'subspecies_enrage',
  'endgame_signature_attack',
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
  const sharedMaterialKeys = resolveEndgameMaterials(spec.category);
  return Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls ?? sharedMaterialKeys.length,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });
}

function createEndgameMonsterEntry(spec) {
  const bounds = makeEndgameEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters, spec.exactBounds);
  const colliders = makeColliders(spec.id, bounds, 'endgame_subspecies_hitbox');
  const iconRecipe = makeIconRecipe(spec.id, 38, 25);
  const budget = makeBudget(spec);

  const rarePartId = `c8_end_part_${spec.endgameSpeciesSlug}`;
  const endgameGearId = `c8_end_gear_${spec.endgameSpeciesSlug}`;

  const subspeciesEcologyMeta = Object.freeze({
    endgameSpeciesSlug: spec.endgameSpeciesSlug,
    variantClassification: spec.variantClassification,
    habitatBiome: spec.habitatBiome,
    threatTier: spec.threatTier,
    rarePartId,
    endgameGearId,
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
    animateStates: CANONICAL_ENDGAME_ANIMATE_STATES,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey: `pack.c8.monsters.${spec.id}.name`,
    i18nLoreKey: `pack.c8.monsters.${spec.id}.lore`,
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
    subspeciesEcologyMeta,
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
            id: `${spec.id}_rare_part_counter`,
            mechanismType: 'subspecies_part_break_counter',
            triggerTags: [spec.weaknessDamageType],
            requiredToolOrElement: spec.weaknessDamageType,
            damageMultiplier: 1.55,
            preservesIntactIngredients: true,
            effectSummaryZh: spec.lore,
          },
        ],
        culinaryAnatomyParts: [
          {
            partId: rarePartId,
            nameZh: spec.name,
            ingredientId: rarePartId,
            anatomicalRegion: 'rare_subspecies_organ',
            baseYield: 1,
            maxYield: 2,
            minDissectionDc: 15,
          },
        ],
        buildRigFn(materials, _vs, variantSeed = 0) {
          return buildEndgameAssetVisual(spec, {
            sharedMaterials: materials || undefined,
            variantSeed,
          });
        },
      });
      inst.subspeciesEcologyMeta = subspeciesEcologyMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildEndgameAssetVisual(spec, ctx);
    },
  });
}

function createEndgamePartEntry(spec) {
  const bounds = makeEndgameEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters, spec.exactBounds);
  const colliders = makeColliders(spec.id, bounds, 'endgame_rare_part_hitbox');
  const iconRecipe = makeIconRecipe(spec.id, 34, 28);
  const budget = makeBudget(spec);

  const sourceMonsterId = `c8_end_${spec.endgameSpeciesSlug}`;
  const forgesGearId = `c8_end_gear_${spec.endgameSpeciesSlug}`;

  const rarePartMeta = Object.freeze({
    endgameSpeciesSlug: spec.endgameSpeciesSlug,
    partSlot: spec.partSlot,
    breakCondition: spec.breakCondition,
    sourceMonsterId,
    forgesGearId,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey: `pack.c8.monsters.${spec.id}.name`,
    i18nLoreKey: `pack.c8.monsters.${spec.id}.lore`,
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
    rarePartMeta,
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
        appraisalDifficultyDc: 15,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'epic',
          suspiciousAuraHintZh: '凝聚高阶亚种魔物变异魔素光泽',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: spec.requiredGuildPlateRank === 'S' ? 'epic' : 'legendary',
          trueStats: {
            endgameSpeciesSlug: spec.endgameSpeciesSlug,
            partSlot: spec.partSlot,
            breakCondition: spec.breakCondition,
            sourceMonsterId,
            forgesGearId,
          },
        },
      });
      inst.rarePartMeta = rarePartMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildEndgameAssetVisual(spec, ctx);
    },
  });
}

function createEndgameGearEntry(spec) {
  const bounds = makeEndgameEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters, spec.exactBounds);
  const colliders = makeColliders(
    spec.id,
    bounds,
    spec.category === 'garment' ? 'endgame_forged_garment_hitbox' : 'endgame_forged_weapon_hitbox'
  );
  const iconRecipe = makeIconRecipe(spec.id, 35, 24);
  const budget = makeBudget(spec);

  const sourceMonsterId = `c8_end_${spec.endgameSpeciesSlug}`;
  const sourcePartId = `c8_end_part_${spec.endgameSpeciesSlug}`;

  const endgameForgeMeta = Object.freeze({
    endgameSpeciesSlug: spec.endgameSpeciesSlug,
    sourceMonsterId,
    sourcePartId,
    gearArchetype: spec.gearArchetype,
  });

  const buyPrice =
    spec.requiredGuildPlateRank === 'SSS'
      ? 1980
      : spec.requiredGuildPlateRank === 'SS'
        ? 1520
        : 1040;
  const sellPrice = Math.round(buyPrice * 0.65);
  const enchantmentBonus = spec.requiredGuildPlateRank === 'S' ? 2 : 3;

  const equipmentMeta = Object.freeze({
    endgameSpeciesSlug: spec.endgameSpeciesSlug,
    sourceMonsterId,
    sourcePartId,
    gearArchetype: spec.gearArchetype,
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
      collectionId: 'c8_mh_endgame_forged_armor',
      acquisitionChannels: Object.freeze(['subspecies_rare_part_forge']),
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
    i18nKey: `pack.c8.monsters.${spec.id}.name`,
    i18nLoreKey: `pack.c8.monsters.${spec.id}.lore`,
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
    endgameForgeMeta,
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
        appraisalDifficultyDc: 16,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'epic',
          suspiciousAuraHintZh: '萦绕高阶亚种魔物稀有部位锻造威压',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: spec.requiredGuildPlateRank === 'S' ? 'epic' : 'legendary',
          trueStats: {
            endgameSpeciesSlug: spec.endgameSpeciesSlug,
            sourceMonsterId,
            sourcePartId,
            gearArchetype: spec.gearArchetype,
            enchantmentBonus,
            buyPrice,
            sellPrice,
          },
        },
      });
      inst.endgameForgeMeta = endgameForgeMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildEndgameAssetVisual(spec, ctx);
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

export const ENDGAME_MONSTER_ENTRIES = Object.freeze(
  ENDGAME_MONSTER_SPECS.map(createEndgameMonsterEntry)
    .map(upgradePart1EndgameEntry)
    .map(upgradePart2EndgameEntry)
);
export const ENDGAME_PART_ENTRIES = Object.freeze(
  ENDGAME_PART_SPECS.map(createEndgamePartEntry).map(upgradePart1EndgameEntry)
);
export const ENDGAME_GEAR_ENTRIES = Object.freeze(
  ENDGAME_GEAR_SPECS.map(createEndgameGearEntry).map(upgradePart2EndgameEntry)
);

const ALL_ENTRIES = Object.freeze([
  ...ENDGAME_MONSTER_ENTRIES,
  ...ENDGAME_PART_ENTRIES,
  ...ENDGAME_GEAR_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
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
