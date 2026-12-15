/**
 * @file src/content/packs/quests_factions/quest_bespoke_props/index.js
 * Session 2 V3.2 Wave W01 Carbon-01 (`L001`):
 * `pack_c12_quest_bespoke_props` (`domain: 'quests_factions'`)
 *
 * Delivers the 2 bespoke quest-commissioned V3.2 assets requested in
 * `docs/voxel_v3/QUEST_CUSTOM_ASSET_REQUESTS.json`:
 *   1. `qst_splitjaw_overturned_cart` (南沟翻倒的牧车, `splitjaw_contract` / `gully`)
 *   2. `qst_white_falcon_dry_hold` (白隼号底舱盖, `grey_reef_manifest` / `customs`)
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SPLITJAW_CART_CLOTH_PARTS,
  SPLITJAW_CART_SPAN,
  SPLITJAW_CART_VS,
  WHITE_FALCON_FURNISHING_META,
  WHITE_FALCON_HOLD_SPAN,
  WHITE_FALCON_HOLD_VS,
  buildContractBudgetFallback,
  buildSplitjawOverturnedCartV3,
  buildWhiteFalconDryHoldV3,
} from './bespoke.js';

export const PACK_ID = 'pack_c12_quest_bespoke_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'quests_factions';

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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
  'PlaceableInteriorFurnishingBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

function makeBoundsFromDimensions([w, h, d]) {
  const hx = +(w * 0.5).toFixed(5);
  const hz = +(d * 0.5).toFixed(5);
  return Object.freeze({
    min: Object.freeze({ x: -hx, y: 0, z: -hz }),
    max: Object.freeze({ x: hx, y: +h.toFixed(5), z: hz }),
  });
}

function makeCollider(id, category, bounds) {
  return Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: category,
      bounds,
    }),
  ]);
}

function makeIconRecipe(id, sharedMats) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedMats[0]]),
    secondaryMaterialIds: Object.freeze([sharedMats[Math.min(1, sharedMats.length - 1)]]),
    fixedMaterialIds: Object.freeze([sharedMats[sharedMats.length - 1]]),
  });
}

function makeDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    hubAnchorTag: 'hub_grand_freeport',
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

const sharedCartMaterials = Object.freeze(['matte_voxel', 'forged_hardware']);
const cartBaseBounds = makeBoundsFromDimensions([2.6, 1.9, 4.0]);
const cartI18nKey = 'pack.c12.quests_factions.qst_splitjaw_overturned_cart.name';
const cartLoreKey = 'pack.c12.quests_factions.qst_splitjaw_overturned_cart.lore';

const baseSplitjawCartEntry = Object.freeze({
  id: 'qst_splitjaw_overturned_cart',
  i18nKey: cartI18nKey,
  i18nLoreKey: cartLoreKey,
  name: '南沟翻倒的牧车',
  nameEn: 'Splitjaw Gully Overturned Shepherd Cart',
  lore: '在裂颚南沟湿滑坡道上向左侧翻的灰橡木牧车，断裂车辐深深陷进淤泥与碎页岩间，倾斜车板下方恰好留出一处可供一人蜷身藏匿的避风空隙，后栏铁钉死死钉住半幅残破旧毡，唯有撕裂的下摆在沟风里猎猎摆动。',
  category: 'vessel',
  domain: PACK_DOMAIN,
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  tags: Object.freeze([
    'vehicle',
    'cart',
    'shepherd_cart',
    'quest_bespoke',
    'slope',
    'splitjaw_contract',
  ]),
  placement: 'slope',
  units: 'meter',
  upAxis: '+Y',
  forwardAxis: '+Z',
  pivotOrigin: 'feet_bottom_center',
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: cartBaseBounds,
  colliders: makeCollider('qst_splitjaw_overturned_cart', 'vessel', cartBaseBounds),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hide_under_cart_bed',
      actionId: 'inspect',
      actorAnchor: 'feet',
      labelZh: '查看车板藏身处',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: -0.1 }), yaw: -Math.PI / 2 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: -0.1 }), yaw: -Math.PI / 2 }),
    }),
  ]),
  budget: Object.freeze({
    category: 'vessel',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: ASSET_BUDGETS.vessel.maxPrimitives,
    declaredPrimitives: 180,
    maxVertices: ASSET_BUDGETS.vessel.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: ASSET_BUDGETS.vessel.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: sharedCartMaterials,
    instanced: false,
    voxelSizeMeters: 0.1,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  }),
  iconRecipe: makeIconRecipe('qst_splitjaw_overturned_cart', sharedCartMaterials),
  discoveryMeta: makeDiscoveryMeta(
    {
      rarityTier: 3,
      familyId: 'fam_c12_quest_bespoke',
      variantId: 'var_splitjaw_overturned_cart',
      appearanceSignature: 'sig_qst_splitjaw_overturned_cart_v32',
      biomeTags: ['steppe_grassland', 'highland_gully'],
      cultureTags: ['neutral_steppe_nomad_khanate', 'marches_ironthorn'],
    },
    cartI18nKey,
    cartLoreKey
  ),
  clothParts: SPLITJAW_CART_CLOTH_PARTS,
  createInstance() {
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id: 'qst_splitjaw_overturned_cart',
      name: '南沟翻倒的牧车',
      nameEn: 'Splitjaw Gully Overturned Shepherd Cart',
      lore: this.lore,
      icon: this.iconRecipe.recipeId,
      tags: [...this.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: '南沟翻倒的牧车',
        maskedLoreZh: this.lore,
        apparentRarity: 'uncommon',
        disguisedStats: { shelterCapacity: 1 },
        suspiciousAuraHintZh: '倾斜车板下方的干爽空隙里似乎曾有人屏息潜伏。',
      },
      revealedTrueState: {
        trueNameZh: '南沟翻倒的牧车',
        trueLoreZh: this.lore,
        alignmentAspect: 'neutral',
        trueRarity: 'rare',
        trueStats: { shelterCapacity: 1, questSceneProp: 1 },
        passivePowers: ['splitjaw_gully_ambush_cover'],
      },
    });
    inst.discoveryMeta = this.discoveryMeta;
    return inst;
  },
  buildVisual() {
    return buildContractBudgetFallback(
      'qst_splitjaw_overturned_cart',
      [2.6, 1.9, 4.0],
      0x6e685f,
      0x3d3127,
      0x463a35
    );
  },
});

const sharedHoldMaterials = Object.freeze(['matte_voxel', 'forged_hardware']);
const holdBaseBounds = makeBoundsFromDimensions([2.205, 1.2, 2.4]);
const holdI18nKey = 'pack.c12.quests_factions.qst_white_falcon_dry_hold.name';
const holdLoreKey = 'pack.c12.quests_factions.qst_white_falcon_dry_hold.lore';

const baseWhiteFalconHoldEntry = Object.freeze({
  id: 'qst_white_falcon_dry_hold',
  i18nKey: holdI18nKey,
  i18nLoreKey: holdLoreKey,
  name: '白隼号底舱盖',
  nameEn: 'White Falcon Quay Dry-Hold Hatch',
  lore: '泊于灰礁海关码头的白隼号底舱木围槛与厚重舱盖，海盐侵蚀的铁箍深深嵌进潮湿船木，舱缝间夹着几缕散落的干黄麦秆，绕远端横轴掀开带铜环的木盖后，可见底舱暗土中仍缠绕着刚萌发的新鲜浅根。',
  category: 'furnishing',
  domain: PACK_DOMAIN,
  baseClass: 'PlaceableInteriorFurnishingBase',
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'hatch',
    'quest_bespoke',
    'quay',
    'grey_reef_manifest',
  ]),
  placement: 'quay',
  units: 'meter',
  upAxis: '+Y',
  forwardAxis: '+Z',
  pivotOrigin: 'feet_bottom_center',
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: holdBaseBounds,
  colliders: makeCollider('qst_white_falcon_dry_hold', 'furnishing', holdBaseBounds),
  furnishingMeta: WHITE_FALCON_FURNISHING_META,
  interactionSockets: WHITE_FALCON_FURNISHING_META.interactionSockets,
  budget: Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: ASSET_BUDGETS.furnishing.maxPrimitives,
    declaredPrimitives: 72,
    maxVertices: ASSET_BUDGETS.furnishing.maxVertices,
    declaredVertices: 2200,
    maxDrawCalls: ASSET_BUDGETS.furnishing.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: sharedHoldMaterials,
    instanced: false,
    voxelSizeMeters: 0.1,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  }),
  iconRecipe: makeIconRecipe('qst_white_falcon_dry_hold', sharedHoldMaterials),
  discoveryMeta: makeDiscoveryMeta(
    {
      rarityTier: 3,
      familyId: 'fam_c12_quest_bespoke',
      variantId: 'var_white_falcon_dry_hold',
      appearanceSignature: 'sig_qst_white_falcon_dry_hold_v32',
      biomeTags: ['coastal_harbor', 'temperate_quay'],
      cultureTags: ['kingdom_greyharbor_south'],
    },
    holdI18nKey,
    holdLoreKey
  ),
  createInstance() {
    const inst = new PlaceableInteriorFurnishingBase({
      id: 'qst_white_falcon_dry_hold',
      name: '白隼号底舱盖',
      nameEn: 'White Falcon Quay Dry-Hold Hatch',
      lore: this.lore,
      icon: this.iconRecipe.recipeId,
      tags: [...this.tags],
      functionalSlotType: 'storage_chest',
      footprintW: 2,
      footprintD: 3,
      heightM: 1.2,
      voxelSize: WHITE_FALCON_HOLD_VS,
      purchaseCostGp: 85,
      requiresFrontAccessClearance: true,
      contributionSpec: {
        comfortScoreDelta: 2,
        storageSlotCapacity: 6,
      },
      voxelPalette: {
        primaryHex: 0x4f3829,
        secondaryHex: 0x35251a,
        accentHex: 0xc9973e,
        emissiveHex: 0xdab558,
      },
    });
    inst.discoveryMeta = this.discoveryMeta;
    return inst;
  },
  buildVisual() {
    return buildContractBudgetFallback(
      'qst_white_falcon_dry_hold',
      [2.205, 1.2, 2.4],
      0x4f3829,
      0x35251a,
      0xc9973e
    );
  },
});

export const SPLITJAW_OVERTURNED_CART_ENTRY = upgrade(
  baseSplitjawCartEntry,
  buildSplitjawOverturnedCartV3,
  SPLITJAW_CART_VS,
  SPLITJAW_CART_SPAN,
  {
    clothParts: SPLITJAW_CART_CLOTH_PARTS,
  }
);

export const WHITE_FALCON_DRY_HOLD_ENTRY = upgrade(
  baseWhiteFalconHoldEntry,
  buildWhiteFalconDryHoldV3,
  WHITE_FALCON_HOLD_VS,
  WHITE_FALCON_HOLD_SPAN
);

export const QUEST_BESPOKE_PROP_ENTRIES = Object.freeze([
  SPLITJAW_OVERTURNED_CART_ENTRY,
  WHITE_FALCON_DRY_HOLD_ENTRY,
]);

export const entries = QUEST_BESPOKE_PROP_ENTRIES;

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: QUEST_BESPOKE_PROP_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      QUEST_BESPOKE_PROP_ENTRIES.map((entry) => {
        const instance = entry.createInstance();
        const visual = entry.buildVisual({ scope, contractBudget: true });
        visual.dispose();
        return instance;
      })
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      packVersion: PACK_VERSION,
      domain: PACK_DOMAIN,
      entryCount: QUEST_BESPOKE_PROP_ENTRIES.length,
      entries: QUEST_BESPOKE_PROP_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of QUEST_BESPOKE_PROP_ENTRIES) {
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export function verifyQuestBespokePropsContract() {
  return validateAssetPackDescriptor(pack);
}

export default pack;
