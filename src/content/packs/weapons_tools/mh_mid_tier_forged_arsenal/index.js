/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/index.js
 * Wave 8 Track C Round C11 Subagent 7/10 + Voxel V3 Wave 13 Carbon-07 & Wave 16 Carbon-09 (32/32 Full-Pack V3):
 * `pack_c11_mh_mid_tier_forged_arsenal`.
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
  SHARED_MH_MID_TIER_MATERIALS,
  buildGreedyMonsterGearMesh,
  buildMidTierMonsterGearVisualHandle,
  computeSteppedBoxBounds,
  getCompiledMidTierGearRecord,
} from './mhMidTierVoxelEngine.js';
import { upgradeMidTierArsenalPart1Entry } from './mastercraftPart1.js';
import { upgradeMidTierArsenalPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_burrower_amethyst_staff.js';
import * as _p3Mod1 from './p3w_coralspine_turtle_towershield.js';
import * as _p3Mod2 from './p3w_crestlizard_venom_katana.js';
import * as _p3Mod3 from './p3w_flamethroat_salamander_lance.js';
import * as _p3Mod4 from './p3w_frostshell_armadillo_shieldmaul.js';
import * as _p3Mod5 from './p3w_goldscale_python_spinesword.js';
import * as _p3Mod6 from './p3w_hooktalon_vulture_longbow.js';
import * as _p3Mod7 from './p3w_icefang_wolfspine_sword.js';
import * as _p3Mod8 from './p3w_mimic_mantis_scythe_blades.js';
import * as _p3Mod9 from './p3w_moltenshell_heavy_arbalest.js';
import * as _p3Mod10 from './p3w_mossbear_paw_greatmaul.js';
import * as _p3Mod11 from './p3w_obsidian_houndfang_stilettos.js';
import * as _p3Mod12 from './p3w_ramhorn_redrock_breakermaul.js';
import * as _p3Mod13 from './p3w_sawclaw_reefcrab_switchaxe.js';
import * as _p3Mod14 from './p3w_sickletail_scorpion_saber.js';
import * as _p3Mod15 from './p3w_sicklewind_twintail_blades.js';
import * as _p3Mod16 from './p3w_thunderhoof_capacitor_halberd.js';
import * as _p3Mod17 from './p3w_voltfin_sharktooth_lance.js';
import * as _p3Mod18 from './p3w_windblade_wyvern_greatbow.js';
import * as _p3Mod19 from './p3w_woodsplitter_tusk_greatsword.js';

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
  const compiledRec = getCompiledMidTierGearRecord(spec);
  const bounds = computeSteppedBoxBounds(compiledRec);
  const measuredLod0 = buildGreedyMonsterGearMesh(compiledRec, spec.voxelSizeMeters);
  const cap = ASSET_BUDGETS[spec.category];

  const i18nKey = `pack.c11.weapons_tools.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.weapons_tools.${spec.id}.lore`;

  const iconRecipe = buildMidTierIconRecipe(spec);
  const discoveryMeta = buildMidTierDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: measuredLod0.primitiveCount,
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
      return buildMidTierMonsterGearVisualHandle(descriptor, spec, compiledRec, ctx);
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
  ALL_32_MH_MID_TIER_SPECS.map((spec) =>
    upgradeMidTierArsenalPart2Entry(
      upgradeMidTierArsenalPart1Entry(createMidTierMonsterGearDescriptor(spec))
    )
  )
);

export const WEAPON_ENTRIES = Object.freeze(
  entries.filter((e) => e.category === 'weapon_tool')
);

export const GARMENT_ENTRIES = Object.freeze(
  entries.filter((e) => e.category === 'garment')
);

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c11_mhg_burrower_amethyst_staff: Object.freeze({ mod: _p3Mod0, vs: 0.01, span: Object.freeze([32, 182, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.095, y: 0.0, z: -0.095 }), max: Object.freeze({ x: 0.095, y: 1.79, z: 0.095 }) }) }),
  c11_mhg_coralspine_turtle_towershield: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([88, 144, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.332, y: 0.0, z: -0.084 }), max: Object.freeze({ x: 0.332, y: 1.152, z: 0.084 }) }) }),
  c11_mhg_crestlizard_venom_katana: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([48, 176, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1, y: 0.0, z: -0.06 }), max: Object.freeze({ x: 0.1, y: 1.384, z: 0.06 }) }) }),
  c11_mhg_flamethroat_salamander_lance: Object.freeze({ mod: _p3Mod3, vs: 0.01, span: Object.freeze([36, 204, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.135, y: 1.98, z: 0.135 }) }) }),
  c11_mhg_frostshell_armadillo_shieldmaul: Object.freeze({ mod: _p3Mod4, vs: 0.01, span: Object.freeze([60, 154, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.27, y: 0.0, z: -0.11 }), max: Object.freeze({ x: 0.27, y: 1.5, z: 0.11 }) }) }),
  c11_mhg_goldscale_python_spinesword: Object.freeze({ mod: _p3Mod5, vs: 0.007, span: Object.freeze([52, 172, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1505, y: 0.0, z: -0.0385 }), max: Object.freeze({ x: 0.1505, y: 1.183, z: 0.0385 }) }) }),
  c11_mhg_hooktalon_vulture_longbow: Object.freeze({ mod: _p3Mod6, vs: 0.008, span: Object.freeze([60, 188, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.128, y: 0.0, z: -0.032 }), max: Object.freeze({ x: 0.128, y: 1.48, z: 0.032 }) }) }),
  c11_mhg_icefang_wolfspine_sword: Object.freeze({ mod: _p3Mod7, vs: 0.009, span: Object.freeze([48, 186, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1845, y: 0.0, z: -0.0495 }), max: Object.freeze({ x: 0.1845, y: 1.602, z: 0.0495 }) }) }),
  c11_mhg_mimic_mantis_scythe_blades: Object.freeze({ mod: _p3Mod8, vs: 0.008, span: Object.freeze([74, 96, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.22, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.22, y: 0.736, z: 0.036 }) }) }),
  c11_mhg_moltenshell_heavy_arbalest: Object.freeze({ mod: _p3Mod9, vs: 0.008, span: Object.freeze([126, 38, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.46, y: 0.0, z: -0.388 }), max: Object.freeze({ x: 0.46, y: 0.248, z: 0.388 }) }) }),
  c11_mhg_mossbear_paw_greatmaul: Object.freeze({ mod: _p3Mod10, vs: 0.008, span: Object.freeze([64, 178, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.216, y: 0.0, z: -0.124 }), max: Object.freeze({ x: 0.216, y: 1.4, z: 0.124 }) }) }),
  c11_mhg_obsidian_houndfang_stilettos: Object.freeze({ mod: _p3Mod11, vs: 0.006, span: Object.freeze([76, 18, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.201, y: 0.0, z: -0.075 }), max: Object.freeze({ x: 0.201, y: 0.054, z: 0.075 }) }) }),
  c11_mhg_ramhorn_redrock_breakermaul: Object.freeze({ mod: _p3Mod12, vs: 0.01, span: Object.freeze([60, 158, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.275, y: 0.0, z: -0.125 }), max: Object.freeze({ x: 0.275, y: 1.49, z: 0.125 }) }) }),
  c11_mhg_sawclaw_reefcrab_switchaxe: Object.freeze({ mod: _p3Mod13, vs: 0.008, span: Object.freeze([78, 202, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.26, y: 0.0, z: -0.06 }), max: Object.freeze({ x: 0.26, y: 1.56, z: 0.06 }) }) }),
  c11_mhg_sickletail_scorpion_saber: Object.freeze({ mod: _p3Mod14, vs: 0.008, span: Object.freeze([48, 148, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.148, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.148, y: 1.136, z: 0.036 }) }) }),
  c11_mhg_sicklewind_twintail_blades: Object.freeze({ mod: _p3Mod15, vs: 0.007, span: Object.freeze([78, 18, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.21, y: 0.0, z: -0.1295 }), max: Object.freeze({ x: 0.21, y: 0.063, z: 0.1295 }) }) }),
  c11_mhg_thunderhoof_capacitor_halberd: Object.freeze({ mod: _p3Mod16, vs: 0.01, span: Object.freeze([50, 200, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.045 }), max: Object.freeze({ x: 0.2, y: 1.96, z: 0.045 }) }) }),
  c11_mhg_voltfin_sharktooth_lance: Object.freeze({ mod: _p3Mod17, vs: 0.009, span: Object.freeze([48, 220, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1935, y: 0.0, z: -0.1485 }), max: Object.freeze({ x: 0.1935, y: 1.953, z: 0.1485 }) }) }),
  c11_mhg_windblade_wyvern_greatbow: Object.freeze({ mod: _p3Mod18, vs: 0.009, span: Object.freeze([64, 188, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1845, y: 0.0, z: -0.0405 }), max: Object.freeze({ x: 0.1845, y: 1.665, z: 0.0405 }) }) }),
  c11_mhg_woodsplitter_tusk_greatsword: Object.freeze({ mod: _p3Mod19, vs: 0.009, span: Object.freeze([48, 192, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1755, y: 0.0, z: -0.0405 }), max: Object.freeze({ x: 0.1755, y: 1.656, z: 0.0405 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
