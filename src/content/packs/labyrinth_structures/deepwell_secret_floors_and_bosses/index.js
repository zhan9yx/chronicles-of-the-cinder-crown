/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/index.js
 * Wave 8 Track C Round C9 Subagent 9 Isolated Polymorphic Asset Pack:
 * pack_c9_deepwell_secret_floors_and_bosses (28 Deepwell hidden floor shortcuts &
 * lost enclave dwellings + 12 secret mutated ecology monsters + 12 1:1 breakable
 * rare part relic drops = 52 high-value subterranean discovery entries).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  SubterraneanSparseEnclaveBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  buildC9DeepwellAssetVisual,
  computeExactC9DeepwellBounds,
  upgradePart1DeepwellEntry,
  upgradePart2DeepwellEntry,
  upgradePart3DeepwellEntry,
} from './secretFloorVoxelEngine.js';
import {
  BREAKABLE_MONSTER_RELIC_SPECS,
  SECRET_MUTATED_MONSTER_SPECS,
} from './secretMonsterAndRelicSpecs.js';
import {
  LOST_ENCLAVE_DWELLING_SPECS,
  SECRET_SHORTCUT_SPECS,
} from './secretStructureSpecs.js';

export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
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
  'LabyrinthInhabitedStructureBase',
  'SubterraneanSparseEnclaveBase',
  'IsekaiMonsterEcologyArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ENCLAVE_BUILDING_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -2.75, y: -2.5, z: -2.25 }),
  max: Object.freeze({ x: 2.75, y: 5, z: 2.25 }),
});

function buildDiscoveryMeta({
  id,
  rarityTier,
  provenanceEligible,
  rewardCategory,
  familyId,
  polityId,
  i18nKey,
  i18nLoreKey,
}) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: Boolean(provenanceEligible),
    rewardCategory,
    familyId,
    variantId: id,
    appearanceSignature: `sig_${id}_c9`,
    biomeTags: Object.freeze(['deepwell_secret_stratum', 'subterranean_enclave']),
    cultureTags: Object.freeze([polityId]),
    sourceEventTags: Object.freeze(['deepwell_hidden_floor']),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function makeIconRecipe(assetId) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: 38,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[1]]),
  });
}

function makeBudget(category, declaredPrimitives, declaredVertices, voxelSizeMeters) {
  const cap = ASSET_BUDGETS[category];
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function createStructureRuntimeInstance(spec, iconRecipeId) {
  if (spec.baseClass === 'SubterraneanSparseEnclaveBase') {
    return new SubterraneanSparseEnclaveBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipeId,
      subterraneanFactionId: spec.subterraneanFactionId,
      causalInfrastructureType: 'underground_river_wharf',
      minEnclaveSpacingM: 295,
      coverageDensityRatioVsSurface: 0.21,
      targetStratumIndices: [3, 4, 5, 6],
    });
  }
  return new LabyrinthInhabitedStructureBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    icon: iconRecipeId,
    voxelSize: spec.voxelSizeMeters || 0.11,
    stories: 1,
    foundationSkirtDepthM: spec.assetGroup === 'enclave_building' ? 2.42 : 2.5,
    footprintWidthM: 5.5,
    footprintDepthM: 4.5,
    wallHeightM: 3.5,
    compatibleStrata: [3, 4, 5, 6],
  });
}

function materializeStructureEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const isBuilding = spec.category === 'building';
  const voxelSizeMeters = spec.voxelSizeMeters || (spec.assetGroup === 'enclave_building' ? 0.11 : 0.1);
  const bounds = computeExactC9DeepwellBounds({ ...spec, category: 'building', voxelSizeMeters });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: isBuilding ? 'deepwell_enclave_dwelling' : 'deepwell_secret_shortcut',
      bounds,
    }),
  ]);

  const budget = makeBudget(
    spec.category,
    isBuilding ? 260 : 48,
    isBuilding ? 16000 : 1800,
    voxelSizeMeters
  );
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: spec.provenanceEligible,
    rewardCategory: 'life_masterwork',
    familyId: spec.assetGroup === 'enclave_building' ? 'fam_c9_lost_enclave' : 'fam_c9_secret_shortcut',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = createStructureRuntimeInstance(spec, iconRecipe.recipeId);
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual({ ...spec, voxelSizeMeters }, ctx);
    },
  };

  if (isBuilding) {
    descriptor.allowSubmergedBelowZero = true;
    descriptor.buildingMeta = Object.freeze({
      buildingRole: 'deepwell_lost_enclave_shelter',
      polityId: spec.polityId,
      stories: 1,
      foundationSkirtDepthM: spec.assetGroup === 'enclave_building' ? 2.42 : 2.5,
      prosperityStatesSupported: Object.freeze([
        'ruined',
        'weathered',
        'flourishing',
        'prosperous',
      ]),
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      floors: Object.freeze([
        Object.freeze({
          id: `${spec.id}_floor_0`,
          kind: 'floor',
          floorId: 0,
          minX: -2.0,
          maxX: 2.0,
          minZ: -1.5,
          maxZ: 1.5,
          y: 0,
          walkable: true,
          materialTag: 'deepwell_flagstone',
        }),
      ]),
      colliders,
      portals: Object.freeze([
        Object.freeze({
          id: `${spec.id}_portal_front`,
          kind: 'doorway',
          fromFloorId: 0,
          toFloorId: 0,
          position: Object.freeze({ x: 0, y: 0, z: 2.0 }),
          clearWidthM: 2.0,
          clearHeightM: 2.5,
          bidirectional: true,
        }),
      ]),
      zeroFloatingVoxelsVerified: true,
    });
  }

  return Object.freeze(descriptor);
}

function materializeMonsterEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const bounds = computeExactC9DeepwellBounds({ ...spec, category: 'creature', assetGroup: 'secret_monster' });
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_body`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_secret_monster',
      bounds,
    }),
  ]);

  const budget = makeBudget('creature', 152, 7800, spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    plainNamingVerified: true,
    pairedBreakablePartId: spec.pairedRelicId,
    secretFloorRange: Object.freeze([...spec.secretFloorRange]),
  });

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: 'fam_c9_deepwell_mutant_fauna',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    polityId: spec.polityId,
    pairedRelicId: spec.pairedRelicId,
    creatureMeta,
    discoveryMeta,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiMonsterEcologyArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        primaryStratumIndex: spec.primaryStratumIndex,
        dietCategory: spec.dietCategory,
        magicStoneTier: spec.magicStoneTier,
        culinaryAnatomyParts: [
          {
            partId: spec.pairedRelicId,
            nameZh: '深井魔物稀有部位',
            ingredientId: spec.pairedRelicId,
            anatomicalRegion: 'dorsal',
          },
        ],
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.pairedRelicId = spec.pairedRelicId;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual(
        { ...spec, category: 'creature', assetGroup: 'secret_monster' },
        ctx
      );
    },
  });
}

function materializeBreakableRelicEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const bounds = computeExactC9DeepwellBounds({ ...spec, category: 'relic', assetGroup: 'breakable_relic' });
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_trophy`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_breakable_relic',
      bounds,
    }),
  ]);

  const budget = makeBudget('relic', 68, 2800, spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: spec.rewardCategory,
    familyId: 'fam_c9_deepwell_breakable_trophy',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const breakablePartMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    sourceMonsterId: spec.sourceMonsterId,
    breakablePartMeta,
    discoveryMeta,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.rarityTier >= 4 ? 'B' : 'C',
        appraisalDifficultyDc: 14,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'rare',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity: spec.rarityTier >= 4 ? 'very_rare' : 'rare',
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.breakablePartMeta = breakablePartMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual(
        { ...spec, category: 'relic', assetGroup: 'breakable_relic' },
        ctx
      );
    },
  });
}

export const SECRET_SHORTCUT_ENTRIES = Object.freeze(
  SECRET_SHORTCUT_SPECS.map((spec) =>
    upgradePart3DeepwellEntry(upgradePart1DeepwellEntry(materializeStructureEntry(spec)))
  )
);

export const LOST_ENCLAVE_DWELLING_ENTRIES = Object.freeze(
  LOST_ENCLAVE_DWELLING_SPECS.map((spec) =>
    upgradePart2DeepwellEntry(upgradePart1DeepwellEntry(materializeStructureEntry(spec)))
  )
);

export const SECRET_STRUCTURE_ENTRIES = Object.freeze([
  ...SECRET_SHORTCUT_ENTRIES,
  ...LOST_ENCLAVE_DWELLING_ENTRIES,
]);

export const SECRET_MONSTER_ENTRIES = Object.freeze(
  SECRET_MUTATED_MONSTER_SPECS.map((spec) => upgradePart3DeepwellEntry(materializeMonsterEntry(spec)))
);

export const BREAKABLE_RELIC_ENTRIES = Object.freeze(
  BREAKABLE_MONSTER_RELIC_SPECS.map((spec) =>
    upgradePart3DeepwellEntry(upgradePart2DeepwellEntry(materializeBreakableRelicEntry(spec)))
  )
);

export const entries = Object.freeze([
  ...SECRET_STRUCTURE_ENTRIES,
  ...SECRET_MONSTER_ENTRIES,
  ...BREAKABLE_RELIC_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope = null) {
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },
  dispose() {},
});

export default pack;
