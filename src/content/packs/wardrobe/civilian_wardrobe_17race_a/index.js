/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_a/index.js
 * Wave 8 Track C Round C11 / Voxel V3 Wave 13 Carbon-05 Lazy-Loadable Asset Pack:
 * `pack_c11_17race_civilian_wardrobe_a` (domain: 'wardrobe').
 *
 * Exports 36 core 7-race civilian attire, artisan aprons, winter cloaks, and occupational
 * headwear garments (`c11_wda_*`) across Human, Half-Elf, Elf, Halfling, Dwarf, Gnome, and Half-Orc:
 *   - Group 1 (11 items): Human & Half-Elf Town, Harbor & Caravan Daily Attire (V3 Part 1)
 *   - Group 2 (10 items): Elf & Halfling Woodland & Pastoral Everyday Garments (7 V3 Part 1 + 3 Part 2)
 *   - Group 3 (15 items): Dwarf, Gnome & Half-Orc Workshop, Tinker & Frontier Attire (Part 2)
 *
 * Every entry provides top-level `i18nKey` & `i18nLoreKey`, complete `discoveryMeta`
 * compliant with `validateAssetDiscoveryMeta`, Route C v2 `hybridRenderHints` + `garmentMeta`,
 * and grounded micro-voxel geometry with 6-BFS 0 floating voxels.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  CIV_SHARED_MATERIAL_KEYS,
  buildCivilianVisualHandle,
  parseDyeHex,
} from './civilianVoxelMesher.js';
import { HUMAN_ELF_HALFLING_SPECS } from './sculptorsHumanElfHalfling.js';
import { DWARF_GNOME_HALFORC_SPECS } from './sculptorsDwarfGnomeHalforc.js';
import { upgradeCivilianWardrobeAPart1Entry } from './mastercraftPart1.js';
import { upgradeCivilianWardrobeAPart2Entry } from './mastercraftPart2.js';

export const CIVILIAN_A_POLITY_IDS = Object.freeze([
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

export const CORE_7_RACE_TAGS = Object.freeze([
  'race_human',
  'race_half_elf',
  'race_elf',
  'race_halfling',
  'race_dwarf',
  'race_gnome',
  'race_half_orc',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

function buildCivilianHybridRenderHints(spec) {
  const cs = spec.clothSpec;
  const dyeChannels = Object.freeze({
    primary: true,
    secondary: true,
    hardwareFixed: true,
  });

  const dualDyeMask = Object.freeze({
    primaryChannel: true,
    secondaryChannel: true,
    fixedHardwareTrim: true,
    primaryZoneLabel: cs.primaryZoneLabel,
    secondaryZoneLabel: cs.secondaryZoneLabel,
  });

  const softClothZones = Object.freeze([
    Object.freeze({
      zoneId: cs.clothZone,
      anchorBoneId: cs.anchorBone,
      colliderProxyType: 'obb_chain',
      swingWeightRange: Object.freeze([0.14, 0.92]),
      stiffness: cs.stiffness,
      damping: cs.damping,
      windResponse: cs.windScale,
      collisionRadiusM: cs.collisionRadius,
    }),
  ]);

  return Object.freeze({
    mode: 'route_c_v2',
    routeVersion: 'route_c_v2',
    partArchetype: cs.partArchetype,
    detachablePart: true,
    colliderProxyType: 'obb_chain',
    anchorBone: cs.anchorBone,
    clothZone: cs.clothZone,
    stiffness: cs.stiffness,
    damping: cs.damping,
    windScale: cs.windScale,
    collisionRadius: cs.collisionRadius,
    maxSwingDeg: cs.maxSwingDeg,
    materialFinish: cs.materialFinish,
    raceAdaptationTag: spec.raceTag,
    dyeChannels,
    dualDyeMask,
    softClothZones,
    expressionBlendTags: Object.freeze(['daily_ease', 'work_focus', 'neutral_ready']),
  });
}

function buildCivilianDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const raceShort = spec.raceTag.replace(/^race_/, '');
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'signature_appearance',
    familyId: `fam_c11_wda_${raceShort}_${spec.slot}`,
    variantId: `var_${spec.id}`,
    appearanceSignature: `appsig_${spec.id}_v1`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([spec.polityId, spec.raceTag, 'c11_civilian_wardrobe_a']),
    hybridProfileId: 'route_c_v2_cloth',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createCivilianGarmentEntry(spec) {
  const i18nKey = `pack.c11.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.wardrobe.${spec.id}.lore`;
  const discoveryMeta = buildCivilianDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 148 : 36,
    elevationDeg: 25,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([CIV_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([CIV_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([CIV_SHARED_MATERIAL_KEYS[1]]),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.boundsHalfW, y: 0, z: -spec.boundsHalfD }),
    max: Object.freeze({ x: spec.boundsHalfW, y: spec.boundsHeight, z: spec.boundsHalfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_volume`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `garment_${spec.slot}`,
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 84,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 4200,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: CIV_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const cleanSecondaryId = spec.defaultSecondaryDyeId.trim().replace(/\s+/g, '_');
  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = spec.shellOffsetMeters;
  }

  const dyeMaskChannels = Object.freeze({
    primaryChannel: spec.defaultPrimaryDyeId,
    secondaryChannel: cleanSecondaryId,
    fixedTrimChannel: CIV_SHARED_MATERIAL_KEYS[1],
  });

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    dyeMaskChannels,
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: cleanSecondaryId,
    collectionId: 'c11_17race_civilian_wardrobe_a',
    acquisitionChannels: Object.freeze(['homeland_tailor_shop', 'artisan_clothier_bench']),
    iconRecipe,
  });

  const hybridRenderHints = buildCivilianHybridRenderHints(spec);

  const frozenSpec = Object.freeze({
    ...spec,
    discoveryMeta,
    hybridRenderHints,
  });

  const rarityWord =
    spec.rarityTier >= 2 ? 'rare' : spec.rarityTier === 1 ? 'uncommon' : 'common';

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags, spec.raceTag],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: spec.rarityTier >= 2 ? 10 : 8,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未整理的${spec.name}`,
        maskedLoreZh: '叠放整齐的各族日常成衣与劳作服饰，展开抖平后即可看清针脚与补丁工艺。',
        apparentRarity: rarityWord,
        disguisedStats: {
          category: 'garment',
          slot: spec.slot,
          polityId: spec.polityId,
        },
        suspiciousAuraHintZh: '布料厚实耐穿，车线与搭扣合乎行会成衣规制',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'neutral',
        trueRarity: rarityWord,
        trueStats: {
          polityId: spec.polityId,
          raceTag: spec.raceTag,
          rarityTier: spec.rarityTier,
          slot: spec.slot,
          shellLayer: spec.shellLayer,
        },
        passivePowers: ['c11_civilian_daily_comfort'],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildCivilianVisualHandle(frozenSpec, grid, ctx);
  }

  const descriptor = Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    raceTag: spec.raceTag,
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags, spec.raceTag]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    defaultPrimaryHex: spec.defaultPrimaryHex,
    defaultSecondaryHex: spec.defaultSecondaryHex,
    garmentMeta,
    hybridRenderHints,
    createInstance,
    buildVisual,
  });

  return upgradeCivilianWardrobeAPart2Entry(upgradeCivilianWardrobeAPart1Entry(descriptor));
}

const ALL_36_SPECS = Object.freeze([
  ...HUMAN_ELF_HALFLING_SPECS,
  ...DWARF_GNOME_HALFORC_SPECS,
]);

import { applyWave9cV2Entries } from '../wave9c_v2/wire.js';
import * as _w9cMod0 from '../wave9c_v2/c11_wda_hum_harbor_striped_shirt.js';
import * as _w9cMod1 from '../wave9c_v2/c11_wda_hum_linen_farmer_tunic.js';
import * as _w9cMod2 from '../wave9c_v2/c11_wda_hum_newsboy_soft_cap.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c11_wda_hum_harbor_striped_shirt: _w9cMod0,
  c11_wda_hum_linen_farmer_tunic: _w9cMod1,
  c11_wda_hum_newsboy_soft_cap: _w9cMod2,
});

import { applyWave10cV2Entries } from '../wave10c_v2/wire.js';
import * as _w10cMod0 from '../wave10c_v2/c11_wda_hum_watch_wool_capelet.js';
import * as _w10cMod1 from '../wave10c_v2/c11_wda_dwf_thick_forge_apron.js';
import * as _w10cMod2 from '../wave10c_v2/c11_wda_helf_caravan_clerk_waistcoat.js';
import * as _w10cMod3 from '../wave10c_v2/c11_wda_helf_scholar_lapel_robe.js';
import * as _w10cMod4 from '../wave10c_v2/c11_wda_hum_bakery_canvas_apron.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c11_wda_hum_watch_wool_capelet: _w10cMod0,
  c11_wda_dwf_thick_forge_apron: _w10cMod1,
  c11_wda_helf_caravan_clerk_waistcoat: _w10cMod2,
  c11_wda_helf_scholar_lapel_robe: _w10cMod3,
  c11_wda_hum_bakery_canvas_apron: _w10cMod4,
});

import { applyWave11cGarments } from '../wave11c_v2/wire.js';
import * as _w11cMod0 from '../wave11c_v2/c11_wda_dwf_highland_wool_cloak.js';
import * as _w11cMod1 from '../wave11c_v2/c11_wda_elf_birchleaf_tunic.js';
import * as _w11cMod2 from '../wave11c_v2/c11_wda_elf_herb_gauze_mantle.js';
import * as _w11cMod3 from '../wave11c_v2/c11_wda_elf_silvermoon_slit_robe.js';
import * as _w11cMod4 from '../wave11c_v2/c11_wda_gnm_alchemist_splash_robe.js';
import * as _w11cMod5 from '../wave11c_v2/c11_wda_gnm_cogwork_tool_tunic.js';
import * as _w11cMod6 from '../wave11c_v2/c11_wda_gnm_watchmaker_apron_suit.js';
import * as _w11cMod7 from '../wave11c_v2/c11_wda_helf_herbalist_pouch_vest.js';
import * as _w11cMod8 from '../wave11c_v2/c11_wda_hlf_angler_reed_capelet.js';
import * as _w11cMod9 from '../wave11c_v2/c11_wda_hlf_harvest_wheat_blouse.js';
import * as _w11cMod10 from '../wave11c_v2/c11_wda_hlf_hearth_knit_shawl.js';
import * as _w11cMod11 from '../wave11c_v2/c11_wda_horc_frontier_wolfpelt_cape.js';
import * as _w11cMod12 from '../wave11c_v2/c11_wda_horc_fur_jerkin_vest.js';
import * as _w11cMod13 from '../wave11c_v2/c11_wda_horc_lumberjack_flannel.js';
import * as _w11cMod14 from '../wave11c_v2/c11_wda_hum_coachman_oilskin_cape.js';
import * as _w11cMod15 from '../wave11c_v2/c11_wda_hum_innkeeper_plaid_skirt.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c11_wda_dwf_highland_wool_cloak: _w11cMod0,
  c11_wda_elf_birchleaf_tunic: _w11cMod1,
  c11_wda_elf_herb_gauze_mantle: _w11cMod2,
  c11_wda_elf_silvermoon_slit_robe: _w11cMod3,
  c11_wda_gnm_alchemist_splash_robe: _w11cMod4,
  c11_wda_gnm_cogwork_tool_tunic: _w11cMod5,
  c11_wda_gnm_watchmaker_apron_suit: _w11cMod6,
  c11_wda_helf_herbalist_pouch_vest: _w11cMod7,
  c11_wda_hlf_angler_reed_capelet: _w11cMod8,
  c11_wda_hlf_harvest_wheat_blouse: _w11cMod9,
  c11_wda_hlf_hearth_knit_shawl: _w11cMod10,
  c11_wda_horc_frontier_wolfpelt_cape: _w11cMod11,
  c11_wda_horc_fur_jerkin_vest: _w11cMod12,
  c11_wda_horc_lumberjack_flannel: _w11cMod13,
  c11_wda_hum_coachman_oilskin_cape: _w11cMod14,
  c11_wda_hum_innkeeper_plaid_skirt: _w11cMod15,
});

import { applyWave15bGarments } from '../wave15b_v2/wire.js';
import * as _w15bMod0 from '../wave15b_v2/c11_wda_hum_winter_thick_scarf.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c11_wda_hum_winter_thick_scarf: _w15bMod0,
});

import { applyWave17aGarments } from '../wave17a_v2/wire.js';
import * as _w17aMod0 from '../wave17a_v2/c11_wda_dwf_brewer_cask_kilt.js';
import * as _w17aMod1 from '../wave17a_v2/c11_wda_dwf_mason_dustproof_coat.js';
import * as _w17aMod2 from '../wave17a_v2/c11_wda_dwf_miner_buckle_jacket.js';
import * as _w17aMod3 from '../wave17a_v2/c11_wda_elf_teahouse_pleat_skirt.js';
import * as _w17aMod4 from '../wave17a_v2/c11_wda_gnm_goggle_leather_aviator.js';
import * as _w17aMod5 from '../wave17a_v2/c11_wda_hlf_checkered_overalls.js';
import * as _w17aMod6 from '../wave17a_v2/c11_wda_hlf_gardener_straw_hat.js';
import * as _w17aMod7 from '../wave17a_v2/c11_wda_hlf_orchard_floral_apron.js';
import * as _w17aMod8 from '../wave17a_v2/c11_wda_horc_ironthorn_wind_hood.js';
import * as _w17aMod9 from '../wave17a_v2/c11_wda_horc_porter_wide_girdle.js';
import * as _w17aMod10 from '../wave17a_v2/c11_wda_horc_snowfield_puttee_pants.js';
const _WAVE17A_V2_OVERRIDES = Object.freeze({
  c11_wda_dwf_brewer_cask_kilt: _w17aMod0,
  c11_wda_dwf_mason_dustproof_coat: _w17aMod1,
  c11_wda_dwf_miner_buckle_jacket: _w17aMod2,
  c11_wda_elf_teahouse_pleat_skirt: _w17aMod3,
  c11_wda_gnm_goggle_leather_aviator: _w17aMod4,
  c11_wda_hlf_checkered_overalls: _w17aMod5,
  c11_wda_hlf_gardener_straw_hat: _w17aMod6,
  c11_wda_hlf_orchard_floral_apron: _w17aMod7,
  c11_wda_horc_ironthorn_wind_hood: _w17aMod8,
  c11_wda_horc_porter_wide_girdle: _w17aMod9,
  c11_wda_horc_snowfield_puttee_pants: _w17aMod10,
});

export const CIVILIAN_WARDROBE_A_ENTRIES = applyWave17aGarments(
  applyWave15bGarments(
    applyWave11cGarments(
      applyWave10cV2Entries(
        applyWave9cV2Entries(
          Object.freeze(
            ALL_36_SPECS.map((spec) => createCivilianGarmentEntry(spec))
          ),
          _WAVE9C_V2_OVERRIDES
        ),
        _WAVE10C_V2_OVERRIDES
      ),
      _WAVE11C_V2_OVERRIDES
    ),
    _WAVE15B_V2_OVERRIDES
  ),
  _WAVE17A_V2_OVERRIDES
);

export { CIV_SHARED_MATERIAL_KEYS, parseDyeHex };

const activePackDisposers = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c11_17race_civilian_wardrobe_a',
  packVersion: '1.0.0',
  craftTier: 'v3_mastercraft',
  domain: 'wardrobe',
  polityIds: CIVILIAN_A_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: CIVILIAN_WARDROBE_A_ENTRIES,

  async load(scope) {
    const instances = CIVILIAN_WARDROBE_A_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelHook === 'function') {
        const fn = cancelHook;
        cancelHook = null;
        fn();
      }
      instances.length = 0;
    };

    activePackDisposers.add(disposeLoaded);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelHook = scope.onDispose(() => {
        cancelHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: 'pack_c11_17race_civilian_wardrobe_a',
      entries: CIVILIAN_WARDROBE_A_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of CIVILIAN_WARDROBE_A_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const fn of Array.from(activePackDisposers)) {
      fn();
    }
    activePackDisposers.clear();
  },
});

export default pack;
