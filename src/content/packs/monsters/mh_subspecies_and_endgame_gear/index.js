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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_abyssjaw_lanternwhale.js';
import * as _p2Mod1 from './b6_p2_blackmire_polyboa.js';
import * as _p2Mod2 from './b6_p2_embermane_flamelion.js';
import * as _p2Mod3 from './b6_p2_frostbone_archmammoth.js';
import * as _p2Mod4 from './b6_p2_galewing_dunefish.js';
import * as _p2Mod5 from './b6_p2_jadeplate_pangolord.js';
import * as _p2Mod6 from './b6_p2_obsidian_magmaape.js';
import * as _p2Mod7 from './b6_p2_prismhorn_monocular.js';
import * as _p2Mod8 from './b6_p2_quicksand_goldmantis.js';
import * as _p2Mod9 from './b6_p2_rediron_moltencrab.js';
import * as _p2Mod10 from './b6_p2_rimefeather_nightstrigid.js';
import * as _p2Mod11 from './b6_p2_silvercrest_galehawk.js';
import * as _p2Mod12 from './b6_p2_starfall_prismdrake.js';
import * as _p2Mod13 from './b6_p2_storm_azurewyvern.js';
import * as _p2Mod14 from './b6_p2_thunderhoof_violetstag.js';
import * as _p2Mod15 from './b6_p2_venomfog_plumeserpent.js';
import * as _p45Mod0 from './p5r_abyssjaw_lanternwhale.js';
import * as _p45Mod1 from './p5r_blackmire_polyboa.js';
import * as _p45Mod2 from './p5r_embermane_flamelion.js';
import * as _p45Mod3 from './p5r_frostbone_archmammoth.js';
import * as _p45Mod4 from './p5r_galewing_dunefish.js';
import * as _p45Mod5 from './p5r_jadeplate_pangolord.js';
import * as _p45Mod6 from './p5r_obsidian_magmaape.js';
import * as _p45Mod7 from './p5r_prismhorn_monocular.js';
import * as _p45Mod8 from './p5r_quicksand_goldmantis.js';
import * as _p45Mod9 from './p5r_rediron_moltencrab.js';
import * as _p45Mod10 from './p5r_rimefeather_nightstrigid.js';
import * as _p45Mod11 from './p5r_silvercrest_galehawk.js';
import * as _p45Mod12 from './p5r_starfall_prismdrake.js';
import * as _p45Mod13 from './p5r_storm_azurewyvern.js';
import * as _p45Mod14 from './p5r_thunderhoof_violetstag.js';
import * as _p4wMod0 from './p4w_gear_blackmire_polyboa.js';
import * as _p4wMod1 from './p4w_gear_frostbone_archmammoth.js';
import * as _p4wMod2 from './p4w_gear_jadeplate_pangolord.js';
import * as _p4wMod3 from './p4w_gear_prismhorn_monocular.js';
import * as _p4wMod4 from './p4w_gear_quicksand_goldmantis.js';
import * as _p4wMod5 from './p4w_gear_rediron_moltencrab.js';
import * as _p4wMod6 from './p4w_gear_silvercrest_galehawk.js';
import * as _p4wMod7 from './p4w_gear_storm_azurewyvern.js';
import * as _p4wMod8 from './p4w_gear_thunderhoof_violetstag.js';
import * as _p4wMod9 from './p4w_gear_venomfog_plumeserpent.js';
import * as _w8aMod0 from './standalone/w8_atomic_c8_end_part_venomfog_plumeserpent.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c8_end_abyssjaw_lanternwhale: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.03, bounds: Object.freeze({ min: Object.freeze({ x: -1.185, y: 0.0, z: -2.16 }), max: Object.freeze({ x: 1.185, y: 0.99, z: 2.16 }) }) }),
  c8_end_blackmire_polyboa: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.044, bounds: Object.freeze({ min: Object.freeze({ x: -0.9108, y: 0.0, z: -2.838 }), max: Object.freeze({ x: 0.9108, y: 1.804, z: 2.838 }) }) }),
  c8_end_embermane_flamelion: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4875, y: 0.0, z: -1.6625 }), max: Object.freeze({ x: 0.4875, y: 1.45, z: 1.6625 }) }) }),
  c8_end_frostbone_archmammoth: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.902, y: 0.0, z: -1.98 }), max: Object.freeze({ x: 0.902, y: 2.772, z: 1.98 }) }) }),
  c8_end_galewing_dunefish: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.016, bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0.0, z: -0.928 }), max: Object.freeze({ x: 1.08, y: 0.352, z: 0.928 }) }) }),
  c8_end_jadeplate_pangolord: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.034, bounds: Object.freeze({ min: Object.freeze({ x: -0.527, y: 0.0, z: -2.006 }), max: Object.freeze({ x: 0.527, y: 1.122, z: 2.006 }) }) }),
  c8_end_obsidian_magmaape: Object.freeze({ mod: _p2Mod6, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.882, y: 0.0, z: -0.77 }), max: Object.freeze({ x: 0.882, y: 1.904, z: 0.77 }) }) }),
  c8_end_prismhorn_monocular: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.62, y: 0.0, z: -1.48 }), max: Object.freeze({ x: 0.62, y: 1.92, z: 1.48 }) }) }),
  c8_end_quicksand_goldmantis: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.715, y: 0.0, z: -1.001 }), max: Object.freeze({ x: 0.715, y: 1.716, z: 1.001 }) }) }),
  c8_end_rediron_moltencrab: Object.freeze({ mod: _p2Mod9, creature: true, vs: 0.044, bounds: Object.freeze({ min: Object.freeze({ x: -1.342, y: 0.0, z: -1.364 }), max: Object.freeze({ x: 1.342, y: 1.32, z: 1.364 }) }) }),
  c8_end_rimefeather_nightstrigid: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -1.8625, y: 0.0, z: -1.375 }), max: Object.freeze({ x: 1.8625, y: 1.375, z: 1.375 }) }) }),
  c8_end_silvercrest_galehawk: Object.freeze({ mod: _p2Mod11, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.764, y: 0.0, z: -0.972 }), max: Object.freeze({ x: 1.764, y: 1.824, z: 0.972 }) }) }),
  c8_end_starfall_prismdrake: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -2.352, y: 0.0, z: -1.872 }), max: Object.freeze({ x: 2.352, y: 1.472, z: 1.872 }) }) }),
  c8_end_storm_azurewyvern: Object.freeze({ mod: _p2Mod13, creature: true, vs: 0.044, bounds: Object.freeze({ min: Object.freeze({ x: -2.277, y: 0.0, z: -2.53 }), max: Object.freeze({ x: 2.277, y: 1.98, z: 2.53 }) }) }),
  c8_end_thunderhoof_violetstag: Object.freeze({ mod: _p2Mod14, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0.0, z: -1.152 }), max: Object.freeze({ x: 0.588, y: 2.04, z: 1.152 }) }) }),
  c8_end_venomfog_plumeserpent: Object.freeze({ mod: _p2Mod15, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -2.16, y: 0.0, z: -1.872 }), max: Object.freeze({ x: 2.16, y: 1.664, z: 1.872 }) }) }),
  c8_end_part_abyssjaw_lanternwhale: Object.freeze({ mod: _p45Mod0, vs: 0.008, span: Object.freeze([92, 64, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.324, y: 0.0, z: -0.148 }), max: Object.freeze({ x: 0.324, y: 0.496, z: 0.148 }) }) }),
  c8_end_part_blackmire_polyboa: Object.freeze({ mod: _p45Mod1, vs: 0.008, span: Object.freeze([68, 54, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.18, y: 0.0, z: -0.204 }), max: Object.freeze({ x: 0.18, y: 0.376, z: 0.204 }) }) }),
  c8_end_part_embermane_flamelion: Object.freeze({ mod: _p45Mod2, vs: 0.0125, span: Object.freeze([60, 54, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3188, y: 0.0, z: -0.1813 }), max: Object.freeze({ x: 0.3188, y: 0.675, z: 0.1812 }) }) }),
  c8_end_part_frostbone_archmammoth: Object.freeze({ mod: _p45Mod3, vs: 0.007812, span: Object.freeze([72, 60, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2617, y: 0.0, z: -0.1523 }), max: Object.freeze({ x: 0.2617, y: 0.4375, z: 0.1523 }) }) }),
  c8_end_part_galewing_dunefish: Object.freeze({ mod: _p45Mod4, vs: 0.008, span: Object.freeze([96, 60, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.356, y: 0.0, z: -0.164 }), max: Object.freeze({ x: 0.356, y: 0.424, z: 0.164 }) }) }),
  c8_end_part_jadeplate_pangolord: Object.freeze({ mod: _p45Mod5, vs: 0.008, span: Object.freeze([68, 52, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0.0, z: -0.196 }), max: Object.freeze({ x: 0.204, y: 0.36, z: 0.196 }) }) }),
  c8_end_part_obsidian_magmaape: Object.freeze({ mod: _p45Mod6, vs: 0.0125, span: Object.freeze([62, 48, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3188, y: 0.0, z: -0.2875 }), max: Object.freeze({ x: 0.3187, y: 0.575, z: 0.2875 }) }) }),
  c8_end_part_prismhorn_monocular: Object.freeze({ mod: _p45Mod7, vs: 0.007812, span: Object.freeze([52, 60, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1523, y: 0.0, z: -0.1055 }), max: Object.freeze({ x: 0.1523, y: 0.4453, z: 0.1055 }) }) }),
  c8_end_part_quicksand_goldmantis: Object.freeze({ mod: _p45Mod8, vs: 0.008, span: Object.freeze([68, 56, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0.0, z: -0.188 }), max: Object.freeze({ x: 0.24, y: 0.376, z: 0.188 }) }) }),
  c8_end_part_rediron_moltencrab: Object.freeze({ mod: _p45Mod9, vs: 0.008, span: Object.freeze([92, 58, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.324, y: 0.0, z: -0.132 }), max: Object.freeze({ x: 0.324, y: 0.376, z: 0.132 }) }) }),
  c8_end_part_rimefeather_nightstrigid: Object.freeze({ mod: _p45Mod10, vs: 0.007812, span: Object.freeze([60, 62, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1992, y: 0.0, z: -0.0859 }), max: Object.freeze({ x: 0.1992, y: 0.4219, z: 0.0859 }) }) }),
  c8_end_part_silvercrest_galehawk: Object.freeze({ mod: _p45Mod11, vs: 0.0125, span: Object.freeze([56, 50, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2938, y: 0.0, z: -0.375 }), max: Object.freeze({ x: 0.2938, y: 0.6, z: 0.375 }) }) }),
  c8_end_part_starfall_prismdrake: Object.freeze({ mod: _p45Mod12, vs: 0.008, span: Object.freeze([68, 60, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.212, y: 0.0, z: -0.156 }), max: Object.freeze({ x: 0.212, y: 0.432, z: 0.156 }) }) }),
  c8_end_part_storm_azurewyvern: Object.freeze({ mod: _p45Mod13, vs: 0.008, span: Object.freeze([88, 66, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.308, y: 0.0, z: -0.124 }), max: Object.freeze({ x: 0.308, y: 0.496, z: 0.124 }) }) }),
  c8_end_part_thunderhoof_violetstag: Object.freeze({ mod: _p45Mod14, vs: 0.008, span: Object.freeze([72, 60, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.284, y: 0.0, z: -0.116 }), max: Object.freeze({ x: 0.284, y: 0.456, z: 0.116 }) }) }),
  c8_end_gear_blackmire_polyboa: Object.freeze({ mod: _p4wMod0, vs: 0.015625, span: Object.freeze([54, 30, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3906, y: 0, z: -0.4375 }), max: Object.freeze({ x: 0.3906, y: 0.3594, z: 0.4375 }) }) }),
  c8_end_gear_frostbone_archmammoth: Object.freeze({ mod: _p4wMod1, vs: 0.015625, span: Object.freeze([52, 98, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3047, y: 0, z: -0.1797 }), max: Object.freeze({ x: 0.3047, y: 1.4688, z: 0.1797 }) }) }),
  c8_end_gear_jadeplate_pangolord: Object.freeze({ mod: _p4wMod2, vs: 0.0125, span: Object.freeze([34, 156, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1437, y: 0, z: -0.1437 }), max: Object.freeze({ x: 0.1438, y: 1.9, z: 0.1438 }) }) }),
  c8_end_gear_prismhorn_monocular: Object.freeze({ mod: _p4wMod3, vs: 0.015625, span: Object.freeze([30, 106, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1797, y: 0, z: -0.1172 }), max: Object.freeze({ x: 0.1797, y: 1.625, z: 0.1172 }) }) }),
  c8_end_gear_quicksand_goldmantis: Object.freeze({ mod: _p4wMod4, vs: 0.0125, span: Object.freeze([60, 76, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2938, y: 0, z: -0.0563 }), max: Object.freeze({ x: 0.2938, y: 0.8875, z: 0.0562 }) }) }),
  c8_end_gear_rediron_moltencrab: Object.freeze({ mod: _p4wMod5, vs: 0.015625, span: Object.freeze([56, 78, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3984, y: 0, z: -0.0938 }), max: Object.freeze({ x: 0.3984, y: 1.1563, z: 0.0938 }) }) }),
  c8_end_gear_silvercrest_galehawk: Object.freeze({ mod: _p4wMod6, vs: 0.0125, span: Object.freeze([24, 110, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0437, y: 0, z: -0.1688 }), max: Object.freeze({ x: 0.0438, y: 1.3125, z: 0.1688 }) }) }),
  c8_end_gear_storm_azurewyvern: Object.freeze({ mod: _p4wMod7, vs: 0.0125, span: Object.freeze([44, 128, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2437, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2438, y: 1.575, z: 0.0688 }) }) }),
  c8_end_gear_thunderhoof_violetstag: Object.freeze({ mod: _p4wMod8, vs: 0.0125, span: Object.freeze([28, 132, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1438, y: 0, z: -0.1688 }), max: Object.freeze({ x: 0.1437, y: 1.5625, z: 0.1688 }) }) }),
  c8_end_gear_venomfog_plumeserpent: Object.freeze({ mod: _p4wMod9, vs: 0.0125, span: Object.freeze([48, 84, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2188, y: 0, z: -0.0437 }), max: Object.freeze({ x: 0.2188, y: 0.9875, z: 0.0438 }) }) }),
  c8_end_part_venomfog_plumeserpent: Object.freeze({ mod: _w8aMod0, vs: 0.008, span: Object.freeze([67, 62, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -0.268, y: 0, z: -0.268 }), max: Object.freeze({ x: 0.268, y: 0.496, z: 0.268 }) }) }),
});
import { applyWave11cV2Pack } from '../../wardrobe/wave11c_v2/wire.js';
import * as _w11cMod0 from '../../wardrobe/wave11c_v2/c8_end_gear_starfall_prismdrake.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c8_end_gear_starfall_prismdrake: _w11cMod0,
});
import { applyWave15aV2Pack } from '../../wardrobe/wave15a_v2/wire.js';
import * as _w15aMod0 from '../../wardrobe/wave15a_v2/c8_end_gear_abyssjaw_lanternwhale.js';
import * as _w15aMod1 from '../../wardrobe/wave15a_v2/c8_end_gear_galewing_dunefish.js';
import * as _w15aMod2 from '../../wardrobe/wave15a_v2/c8_end_gear_rimefeather_nightstrigid.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c8_end_gear_abyssjaw_lanternwhale: _w15aMod0,
  c8_end_gear_galewing_dunefish: _w15aMod1,
  c8_end_gear_rimefeather_nightstrigid: _w15aMod2,
});
import { applyWave15bV2Pack } from '../../wardrobe/wave15b_v2/wire.js';
import * as _w15bMod0 from '../../wardrobe/wave15b_v2/c8_end_gear_embermane_flamelion.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c8_end_gear_embermane_flamelion: _w15bMod0,
});
import { applyWave15cV2Pack } from '../../wardrobe/wave15c_v2/wire.js';
import * as _w15cMod0 from '../../wardrobe/wave15c_v2/c8_end_gear_obsidian_magmaape.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c8_end_gear_obsidian_magmaape: _w15cMod0,
});
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyWave15cV2Pack(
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
));

export default pack;
