/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_b/index.js
 * Wave 8 Track C Round C11 / Voxel V3 Wave 13 Carbon-06 + Wave 16 Carbon-07 Lazy-Loadable Asset Pack:
 * `pack_c11_17race_civilian_wardrobe_b` (domain: 'wardrobe').
 *
 * Exports 36 micro-voxel ethnic & civilian garments (`c11_wdb_*`) across 10 distinctive
 * playable races (Full-Pack 36/36 V3 Mastercraft Racial-Tailored Garments),
 * fully compatible with `RouteCPackAdapter.buildSoftClothFromC7Part(entry)` and
 * `validateAssetDiscoveryMeta`.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  WDB_SHARED_MATERIAL_KEYS,
  buildWardrobe17RaceVisualHandle,
  parseDyeHex,
} from './wardrobe17RaceBMesher.js';
import { WARDROBE_17RACE_B_SPECS } from './wardrobe17RaceBSpecs.js';
import { upgradeWardrobe17RaceBPart1Entry } from './mastercraftPart1.js';
import { MASTER, upgradeWardrobe17RaceBPart2Entry } from './mastercraftPart2.js';

export const PACK_ID = 'pack_c11_17race_civilian_wardrobe_b';

export const WARDROBE_17RACE_B_POLITY_IDS = Object.freeze([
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

export const SUPPORTED_10_RACE_IDS = Object.freeze([
  'drow',
  'duergar',
  'dragonborn',
  'tiefling',
  'catfolk',
  'lizardfolk',
  'clifferry_folk',
  'lampborn',
  'ridgeborn',
  'woodland_giant',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const SHELL_LAYER_BANDS = Object.freeze({
  1: Object.freeze({ min: 0.008, max: 0.018 }),
  2: Object.freeze({ min: 0.019, max: 0.031 }),
  3: Object.freeze({ min: 0.032, max: 0.048 }),
  4: Object.freeze({ min: 0.049, max: 0.120 }),
});

function buildRouteCV2HybridHints(spec) {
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
      swingWeightRange: Object.freeze([0.16, 0.94]),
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
    dyeChannels,
    dualDyeMask,
    softClothZones,
    expressionBlendTags: Object.freeze(['neutral_ready', 'wind_squint', 'travel_stride']),
  });
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'signature_appearance',
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `appsig_${spec.id}_v1`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    hybridProfileId: 'route_c_v2_cloth',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createWardrobe17RaceBEntry(spec) {
  const i18nKey = `pack.c11.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.wardrobe.${spec.id}.lore`;
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);
  const hybridRenderHints = buildRouteCV2HybridHints(spec);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 148 : 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([WDB_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([WDB_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([WDB_SHARED_MATERIAL_KEYS[1]]),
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
    sharedMaterialKeys: WDB_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = spec.shellOffsetMeters;
  }

  const dyeMaskChannels = Object.freeze({
    primaryChannel: spec.defaultPrimaryDyeId,
    secondaryChannel: spec.defaultSecondaryDyeId,
    fixedTrimChannel: WDB_SHARED_MATERIAL_KEYS[1],
  });

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    raceId: spec.raceId,
    racialGroup: spec.racialGroup,
    cutoutAnatomyFeature: spec.cutoutAnatomyFeature,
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
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'c11_17race_civilian_wardrobe_b',
    acquisitionChannels: Object.freeze(['homeland_tailor_shop', 'regional_cultural_merchant']),
    iconRecipe,
  });

  const frozenSpec = Object.freeze({
    ...spec,
    discoveryMeta,
    hybridRenderHints,
  });

  function createInstance() {
    const apparentRarity = spec.rarityTier === 3 ? 'rare' : spec.rarityTier === 2 ? 'uncommon' : 'common';
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: spec.rarityTier === 3 ? 13 : spec.rarityTier === 2 ? 11 : 10,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未整理的${spec.name}`,
        maskedLoreZh: '叠放整齐的民族常服与行装，展开核对针脚与留孔剪裁后即可确认所属部族。',
        apparentRarity,
        disguisedStats: {
          category: 'garment',
          polityId: spec.polityId,
          raceId: spec.raceId,
        },
        suspiciousAuraHintZh: '面料扎实考究，按种族体型预留了舒适活动开口',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'neutral',
        trueRarity: apparentRarity,
        trueStats: {
          polityId: spec.polityId,
          raceId: spec.raceId,
          rarityTier: spec.rarityTier,
          rewardCategory: discoveryMeta.rewardCategory,
          slot: spec.slot,
          shellLayer: spec.shellLayer,
        },
        passivePowers: [`c11_ethnic_attire_${spec.raceId}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildWardrobe17RaceVisualHandle(frozenSpec, grid, ctx);
  }

  return upgradeWardrobe17RaceBPart2Entry(
    upgradeWardrobe17RaceBPart1Entry(
      Object.freeze({
        id: spec.id,
        i18nKey,
        i18nLoreKey,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        raceId: spec.raceId,
        racialGroup: spec.racialGroup,
        category: 'garment',
        domain: 'wardrobe',
        baseClass: 'IsekaiRelicAndGuildArtifactBase',
        slot: spec.slot,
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
        discoveryMeta,
        defaultPrimaryHex: spec.defaultPrimaryHex,
        defaultSecondaryHex: spec.defaultSecondaryHex,
        garmentMeta,
        hybridRenderHints,
        createInstance,
        buildVisual,
      })
    )
  );
}

import { applyWave11cGarments } from '../wave11c_v2/wire.js';
import * as _w11cMod0 from '../wave11c_v2/c11_wdb_catfolk_sandgauze_bloomers.js';
import * as _w11cMod1 from '../wave11c_v2/c11_wdb_clifferry_windsail_stole.js';
import * as _w11cMod2 from '../wave11c_v2/c11_wdb_dragonborn_brasscrest_mantle.js';
import * as _w11cMod3 from '../wave11c_v2/c11_wdb_dragonborn_tailslit_kilt.js';
import * as _w11cMod4 from '../wave11c_v2/c11_wdb_drow_cavern_split_skirt.js';
import * as _w11cMod5 from '../wave11c_v2/c11_wdb_drow_gloamcrystal_shadehat.js';
import * as _w11cMod6 from '../wave11c_v2/c11_wdb_drow_spidersilk_mantle.js';
import * as _w11cMod7 from '../wave11c_v2/c11_wdb_duergar_riveted_fireapron.js';
import * as _w11cMod8 from '../wave11c_v2/c11_wdb_lampborn_dawnstar_ritualskirt.js';
import * as _w11cMod9 from '../wave11c_v2/c11_wdb_lampborn_glazelantern_sash.js';
import * as _w11cMod10 from '../wave11c_v2/c11_wdb_lampborn_moonveil_mitre.js';
import * as _w11cMod11 from '../wave11c_v2/c11_wdb_lampborn_warmglow_silkshawl.js';
import * as _w11cMod12 from '../wave11c_v2/c11_wdb_lizardfolk_bonebead_ritualkilt.js';
import * as _w11cMod13 from '../wave11c_v2/c11_wdb_lizardfolk_plumevine_hunthat.js';
import * as _w11cMod14 from '../wave11c_v2/c11_wdb_lizardfolk_reedweave_raincape.js';
import * as _w11cMod15 from '../wave11c_v2/c11_wdb_ridgeborn_peakcrest_girdle.js';
import * as _w11cMod16 from '../wave11c_v2/c11_wdb_tiefling_bellchime_pleatskirt.js';
import * as _w11cMod17 from '../wave11c_v2/c11_wdb_tiefling_hornwrap_headscarf.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c11_wdb_catfolk_sandgauze_bloomers: _w11cMod0,
  c11_wdb_clifferry_windsail_stole: _w11cMod1,
  c11_wdb_dragonborn_brasscrest_mantle: _w11cMod2,
  c11_wdb_dragonborn_tailslit_kilt: _w11cMod3,
  c11_wdb_drow_cavern_split_skirt: _w11cMod4,
  c11_wdb_drow_gloamcrystal_shadehat: _w11cMod5,
  c11_wdb_drow_spidersilk_mantle: _w11cMod6,
  c11_wdb_duergar_riveted_fireapron: _w11cMod7,
  c11_wdb_lampborn_dawnstar_ritualskirt: _w11cMod8,
  c11_wdb_lampborn_glazelantern_sash: _w11cMod9,
  c11_wdb_lampborn_moonveil_mitre: _w11cMod10,
  c11_wdb_lampborn_warmglow_silkshawl: _w11cMod11,
  c11_wdb_lizardfolk_bonebead_ritualkilt: _w11cMod12,
  c11_wdb_lizardfolk_plumevine_hunthat: _w11cMod13,
  c11_wdb_lizardfolk_reedweave_raincape: _w11cMod14,
  c11_wdb_ridgeborn_peakcrest_girdle: _w11cMod15,
  c11_wdb_tiefling_bellchime_pleatskirt: _w11cMod16,
  c11_wdb_tiefling_hornwrap_headscarf: _w11cMod17,
});

import { applyWave15aV2Entries } from '../wave15a_v2/wire.js';
import * as _w15aMod0 from '../wave15a_v2/c11_wdb_duergar_obsidian_workcoat.js';
import * as _w15aMod1 from '../wave15a_v2/c11_wdb_tiefling_crimson_festshawl.js';
import * as _w15aMod2 from '../wave15a_v2/c11_wdb_lizardfolk_fishskin_jerkin.js';
import * as _w15aMod3 from '../wave15a_v2/c11_wdb_ridgeborn_snowpeak_furmantle.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c11_wdb_duergar_obsidian_workcoat: _w15aMod0,
  c11_wdb_tiefling_crimson_festshawl: _w15aMod1,
  c11_wdb_lizardfolk_fishskin_jerkin: _w15aMod2,
  c11_wdb_ridgeborn_snowpeak_furmantle: _w15aMod3,
});

import { applyWave15bGarments } from '../wave15b_v2/wire.js';
import * as _w15bMod0 from '../wave15b_v2/c11_wdb_clifferry_cloudknot_tunic.js';
import * as _w15bMod1 from '../wave15b_v2/c11_wdb_tiefling_starbias_waycoat.js';
import * as _w15bMod2 from '../wave15b_v2/c11_wdb_woodgiant_mossweave_tunic.js';
import * as _w15bMod3 from '../wave15b_v2/c11_wdb_woodgiant_vineblossom_cape.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c11_wdb_clifferry_cloudknot_tunic: _w15bMod0,
  c11_wdb_tiefling_starbias_waycoat: _w15bMod1,
  c11_wdb_woodgiant_mossweave_tunic: _w15bMod2,
  c11_wdb_woodgiant_vineblossom_cape: _w15bMod3,
});

import { applyWave15cGarments } from '../wave15c_v2/wire.js';
import * as _w15cMod0 from '../wave15c_v2/c11_wdb_dragonborn_scaleweave_robe.js';
import * as _w15cMod1 from '../wave15c_v2/c11_wdb_drow_nightcap_tunic.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c11_wdb_dragonborn_scaleweave_robe: _w15cMod0,
  c11_wdb_drow_nightcap_tunic: _w15cMod1,
});

import { applyWave17aGarments } from '../wave17a_v2/wire.js';
import * as _w17aMod0 from '../wave17a_v2/c11_wdb_catfolk_bellcord_agilitysash.js';
const _WAVE17A_V2_OVERRIDES = Object.freeze({
  c11_wdb_catfolk_bellcord_agilitysash: _w17aMod0,
});

import { applyWave17bGarments } from '../wave17b_v2/wire.js';
import * as _w17bMod0 from '../wave17b_v2/c11_wdb_catfolk_earslot_hoodcape.js';
import * as _w17bMod1 from '../wave17b_v2/c11_wdb_catfolk_softsole_nightboots.js';
import * as _w17bMod2 from '../wave17b_v2/c11_wdb_clifferry_astrolabe_crest.js';
import * as _w17bMod3 from '../wave17b_v2/c11_wdb_clifferry_highwind_visorwrap.js';
import * as _w17bMod4 from '../wave17b_v2/c11_wdb_dragonborn_flamegold_sash.js';
import * as _w17bMod5 from '../wave17b_v2/c11_wdb_duergar_deepmine_dustwrap.js';
import * as _w17bMod6 from '../wave17b_v2/c11_wdb_duergar_forge_ironboots.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c11_wdb_catfolk_earslot_hoodcape: _w17bMod0,
  c11_wdb_catfolk_softsole_nightboots: _w17bMod1,
  c11_wdb_clifferry_astrolabe_crest: _w17bMod2,
  c11_wdb_clifferry_highwind_visorwrap: _w17bMod3,
  c11_wdb_dragonborn_flamegold_sash: _w17bMod4,
  c11_wdb_duergar_deepmine_dustwrap: _w17bMod5,
  c11_wdb_duergar_forge_ironboots: _w17bMod6,
});

export const WARDROBE_17RACE_B_ENTRIES = applyWave17bGarments(
  applyWave17aGarments(
  applyWave15cGarments(
  applyWave15bGarments(
  applyWave15aV2Entries(
  applyWave11cGarments(
    Object.freeze(
      WARDROBE_17RACE_B_SPECS.map((spec) => createWardrobe17RaceBEntry(spec))
    ),
    _WAVE11C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
),
  _WAVE17A_V2_OVERRIDES
),
  _WAVE17B_V2_OVERRIDES
);

export { WDB_SHARED_MATERIAL_KEYS, parseDyeHex };

const activePackDisposers = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: 'wardrobe',
  polityIds: WARDROBE_17RACE_B_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: WARDROBE_17RACE_B_ENTRIES,

  async load(scope) {
    const instances = WARDROBE_17RACE_B_ENTRIES.map((entry) => entry.createInstance());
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
      packId: PACK_ID,
      entries: WARDROBE_17RACE_B_ENTRIES,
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
    for (const entry of WARDROBE_17RACE_B_ENTRIES) {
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
