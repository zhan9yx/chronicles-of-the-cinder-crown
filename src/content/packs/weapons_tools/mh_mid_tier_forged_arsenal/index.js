/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/index.js
 * Wave 8 Track C Round C11 Subagent 7/10: `pack_c11_mh_mid_tier_forged_arsenal`.
 *
 * Exports 32 bespoke mid-tier ecological monster-forged gear assets (`domain: 'weapons_tools'`,
 * ID prefix `c11_mhg_`, `iconRecipe.recipeId` prefix `icon_c11_mhg_`):
 *   - 20 Monster-Forged Signature Weapons (`category: 'weapon_tool'`, `rewardCategory: 'weapon'`)
 *   - 12 Route C v2 Compatible Hunter Armors (`category: 'garment'`, `rewardCategory: 'signature_appearance'`,
 *     with full `garmentMeta` and `hybridRenderHints.mode === 'route_c_v2'`)
 *
 * Strictly adheres to AssetPackContract (contractVersion = 1) and the Track C authority
 * boundary (zero combat attack/defense values or drop probability overrides).
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ALL_32_MH_MID_TIER_SPECS,
  C11_THIRTY_TWO_MONSTER_SLUGS,
  MH_MID_TIER_GARMENT_SPECS,
  MH_MID_TIER_WEAPON_SPECS,
} from './mhMidTierCatalogSpecs.js';
import {
  NINE_POLITY_IDS,
  buildMidTierDiscoveryMeta,
  buildMidTierIconRecipe,
  buildMidTierWeaponBundle,
  buildRouteCV2GarmentBundle,
} from './mhMidTierRigHelpers.js';
import {
  MH_GEAR_SCULPTORS,
  SHARED_MH_MID_TIER_MATERIALS,
  buildGreedyMonsterGearMesh,
  buildMidTierMonsterGearVisualHandle,
  computeSteppedBoxBounds,
} from './mhMidTierVoxelEngine.js';

export const PACK_ID = 'pack_c11_mh_mid_tier_forged_arsenal';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

function createMonsterForgedRelicInstance(entry, spec) {
  const trueRarity = spec.rarityTier >= 3 ? 'rare' : 'uncommon';

  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    icon: entry.iconRecipe.recipeId,
    tags: [...entry.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    appraisalDifficultyDc: spec.rarityTier >= 3 ? 15 : 13,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: entry.name,
      maskedLoreZh: '器表保留中阶生态魔物甲壳与毛皮锻接肌理，经猎人公会铁匠核验即可登记素材谱系。',
      apparentRarity: 'uncommon',
      disguisedStats: {
        suggestedRarityTier: 2,
      },
      suspiciousAuraHintZh: '甲壳叠片与齿骨铆接紧实，透出鲜明野外狩猎地域气息',
    },
    revealedTrueState: {
      trueNameZh: entry.name,
      trueLoreZh: entry.lore,
      alignmentAspect: 'blessed',
      trueRarity,
      trueStats: {
        polityId: spec.polityId,
        familyId: spec.familyId,
        gearArchetype: spec.gearArchetype,
        sourceMonsterSlug: spec.sourceMonsterSlug,
        materialMonsterSlugs: [...spec.materialMonsterSlugs],
        suggestedRarityTier: spec.rarityTier,
      },
      passivePowers: ['primary_dye_channel', 'secondary_dye_channel'],
      otherworldInscriptionZh: '公会猎匠炉火锻印',
    },
  });

  inst.polityId = spec.polityId;
  inst.familyId = spec.familyId;
  inst.monsterForgeMeta = entry.monsterForgeMeta;
  inst.discoveryMeta = entry.discoveryMeta;
  if (entry.garmentMeta) {
    inst.garmentMeta = entry.garmentMeta;
    inst.hybridRenderHints = entry.hybridRenderHints;
  } else {
    inst.attachmentProfile = entry.attachmentProfile;
    inst.gripSockets = entry.gripSockets;
  }
  return inst;
}

function createMidTierMonsterGearDescriptor(spec) {
  const sculptFn = MH_GEAR_SCULPTORS[spec.sculptKey];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing monster gear sculptor "${spec.sculptKey}" for "${spec.id}"`);
  }

  let cachedBoxes = null;
  function getBoxes() {
    if (!cachedBoxes) {
      cachedBoxes = Object.freeze(sculptFn(spec.palette));
    }
    return cachedBoxes;
  }

  const initialBoxes = getBoxes();
  const bounds = computeSteppedBoxBounds(initialBoxes, spec.voxelSizeMeters);
  const measuredLod0 = buildGreedyMonsterGearMesh(initialBoxes, spec.voxelSizeMeters);
  const cap = ASSET_BUDGETS[spec.category];

  const i18nKey = `pack.c11.weapons_tools.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.weapons_tools.${spec.id}.lore`;

  const iconRecipe = buildMidTierIconRecipe(spec);
  const discoveryMeta = buildMidTierDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: initialBoxes.length,
    maxVertices: cap.maxVertices,
    declaredVertices: measuredLod0.vertexCount,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: SHARED_MH_MID_TIER_MATERIALS.length,
    sharedMaterialKeys: SHARED_MH_MID_TIER_MATERIALS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const monsterForgeMeta = Object.freeze({
    sourceMonsterSlug: spec.sourceMonsterSlug,
    materialMonsterSlugs: Object.freeze([...spec.materialMonsterSlugs]),
    gearArchetype: spec.gearArchetype,
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    polityId: spec.polityId,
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
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    familyId: spec.familyId,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    budget,
    iconRecipe,
    monsterForgeMeta,
    discoveryMeta,
    createInstance() {
      return createMonsterForgedRelicInstance(descriptor, spec);
    },
    buildVisual(ctx = {}) {
      return buildMidTierMonsterGearVisualHandle(descriptor, spec, getBoxes(), ctx);
    },
  };

  if (spec.category === 'garment') {
    const gBundle = buildRouteCV2GarmentBundle(spec, bounds, iconRecipe);
    descriptor.colliders = gBundle.colliders;
    descriptor.interactionSockets = gBundle.interactionSockets;
    descriptor.garmentMeta = gBundle.garmentMeta;
    descriptor.hybridRenderHints = gBundle.hybridRenderHints;
  } else {
    const wBundle = buildMidTierWeaponBundle(spec, bounds);
    descriptor.colliders = wBundle.colliders;
    descriptor.interactionSockets = wBundle.interactionSockets;
    descriptor.attachmentProfile = wBundle.attachmentProfile;
    descriptor.gripSockets = wBundle.gripSockets;
    descriptor.visualCraftMeta = Object.freeze({
      equipmentSlot: wBundle.preset.equipmentSlot,
      handedness: wBundle.preset.handedness,
      weightKg: spec.weightKg,
      requiredGuildPlateRank: spec.requiredGuildPlateRank,
    });
  }

  return Object.freeze(descriptor);
}

export const entries = Object.freeze(
  ALL_32_MH_MID_TIER_SPECS.map(createMidTierMonsterGearDescriptor)
);

export const WEAPON_ENTRIES = Object.freeze(
  entries.filter((e) => e.category === 'weapon_tool')
);

export const GARMENT_ENTRIES = Object.freeze(
  entries.filter((e) => e.category === 'garment')
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,

  async load(scope = null) {
    const instances = entries.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedRecord = Object.freeze({
      packId: PACK_ID,
      entries,
      instances: Object.freeze([...instances]),
      dispose() {
        if (disposed) return;
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => loadedRecord.dispose());
    }
    return loadedRecord;
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerIsekaiRelicOrArtifact !== 'function') {
      throw new TypeError('WorldContentRegistry with registerIsekaiRelicOrArtifact() is required');
    }
    let count = 0;
    for (const entry of entries) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export function verifyMidTierForgedArsenalContract() {
  return validateAssetPackDescriptor(pack);
}

export {
  C11_THIRTY_TWO_MONSTER_SLUGS,
  MH_MID_TIER_GARMENT_SPECS,
  MH_MID_TIER_WEAPON_SPECS,
  NINE_POLITY_IDS,
};

export default pack;
