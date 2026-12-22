/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/index.js
 * Wave 7 Round C7 Agent 2 + Voxel V3 Wave 13 Carbon-03 & Wave 15 Carbon-10 Full-Pack 32/32 V3 Asset Pack:
 * `pack_c7_route_c_soft_cloth_parts` (domain: 'wardrobe').
 *
 * Exports 32 detachable Route C v2/v3 soft-cloth attachments (8 long capes & traveler cloaks,
 * 8 pleated & split skirt hems/robe tails, 8 scarves/shawls/waist sashes, and 8 long hair,
 * ponytail & twin-braid clusters) equipped with stable i18n keys (`i18nKey` / `i18nLoreKey`),
 * complete constrained soft-cloth physics `hybridRenderHints`, and dual-channel dye masks.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  SOFT_CLOTH_SHARED_MATERIAL_KEYS,
  buildSoftClothVisualHandle,
  parseDyeHex,
} from './softClothVoxelMesher.js';
import { CAPES_AND_HEMS_SPECS } from './sculptorsCapesAndHems.js';
import { SCARVES_AND_HAIR_SPECS } from './sculptorsScarvesAndHair.js';
import { upgradeSoftClothPart1Entry } from './mastercraftPart1.js';
import { upgradeSoftClothPart2Entry } from './mastercraftPart2.js';

export const SOFT_CLOTH_POLITY_IDS = Object.freeze([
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

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const ROUTE_C_V2_PART_ARCHETYPES = Object.freeze([
  'long_cape',
  'traveler_cloak',
  'pleated_skirt_hem',
  'split_robe_tail',
  'scarf_sash',
  'hair_cluster',
]);

export const ROUTE_C_V2_ANCHOR_BONES = Object.freeze([
  'clavicle_bridge',
  'spine_upper',
  'pelvis_back',
  'neck_base',
  'head_crown',
  'head_occipital',
]);

function freezeSoftClothHybridHints(raw) {
  return Object.freeze({
    routeVersion: raw.routeVersion,
    partArchetype: raw.partArchetype,
    detachablePart: Boolean(raw.detachablePart),
    colliderProxyType: raw.colliderProxyType || 'obb_chain',
    anchorBone: raw.anchorBone,
    stiffness: raw.stiffness,
    damping: raw.damping,
    windScale: raw.windScale,
    collisionRadius: raw.collisionRadius,
    maxSwingDeg: raw.maxSwingDeg,
    dualDyeMask: Object.freeze({
      primaryChannel: Boolean(raw.dualDyeMask.primaryChannel),
      secondaryChannel: Boolean(raw.dualDyeMask.secondaryChannel),
      fixedHardwareTrim: Boolean(raw.dualDyeMask.fixedHardwareTrim),
      primaryZoneLabel: raw.dualDyeMask.primaryZoneLabel,
      secondaryZoneLabel: raw.dualDyeMask.secondaryZoneLabel,
    }),
    softClothZones: Object.freeze(
      raw.softClothZones.map((zone) =>
        Object.freeze({
          zoneId: zone.zoneId,
          anchorBoneId: zone.anchorBoneId,
          colliderProxyType: zone.colliderProxyType || 'obb_chain',
          swingWeightRange: Object.freeze([
            zone.swingWeightRange[0],
            zone.swingWeightRange[1],
          ]),
          stiffness: zone.stiffness,
          damping: zone.damping,
          windResponse: zone.windResponse,
          collisionRadiusM: zone.collisionRadiusM,
        })
      )
    ),
    expressionBlendTags: Object.freeze([...raw.expressionBlendTags]),
  });
}

function createSoftClothWardrobeEntry(spec) {
  const i18nKey = `pack.c7.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.wardrobe.${spec.id}.lore`;

  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = spec.shellOffsetMeters;
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 148 : 34,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SOFT_CLOTH_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SOFT_CLOTH_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SOFT_CLOTH_SHARED_MATERIAL_KEYS[1]]),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const dyeMaskChannels = Object.freeze({
    primaryChannel: spec.defaultPrimaryDyeId,
    secondaryChannel: spec.defaultSecondaryDyeId,
    fixedTrimChannel: SOFT_CLOTH_SHARED_MATERIAL_KEYS[1],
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
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: spec.collectionId,
    acquisitionChannels: Object.freeze([...spec.acquisitionChannels]),
    iconRecipe,
  });

  const hybridRenderHints = freezeSoftClothHybridHints(spec.hybridRenderHints);

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.boundsHalfW, y: 0, z: -spec.boundsHalfD }),
    max: Object.freeze({ x: spec.boundsHalfW, y: spec.boundsHeight, z: spec.boundsHalfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pickup`,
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
    sharedMaterialKeys: SOFT_CLOTH_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const frozenSpec = Object.freeze({
    ...spec,
    hybridRenderHints,
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: 10,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未解开的${spec.name}`,
        maskedLoreZh: '折叠齐整的旅途软布挂件，抖开折痕后便可看清锁边针脚与挂扣构造。',
        apparentRarity: 'common',
        disguisedStats: { slot: spec.slot, shellLayer: spec.shellLayer },
        suspiciousAuraHintZh: '面料垂顺厚实，金属挂扣扣合严密',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.guildRank === 'D' ? 'rare' : 'uncommon',
        trueStats: {
          slot: spec.slot,
          shellLayer: spec.shellLayer,
          shellOffsetMeters: spec.shellOffsetMeters,
          polityId: spec.polityId,
          partArchetype: hybridRenderHints.partArchetype,
        },
        passivePowers: [`route_c_v2_${hybridRenderHints.partArchetype}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    return buildSoftClothVisualHandle(frozenSpec, ctx);
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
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
    garmentMeta,
    hybridRenderHints,
    createInstance,
    buildVisual,
  });
}

const ALL_SOFT_CLOTH_SPECS = [...CAPES_AND_HEMS_SPECS, ...SCARVES_AND_HAIR_SPECS];

import { applyWave9cV2Entries } from '../wave9c_v2/wire.js';
import * as _w9cMod0 from '../wave9c_v2/c7_cloth_hair_braided_silk_plait.js';
import * as _w9cMod1 from '../wave9c_v2/c7_cloth_hair_choppy_bangs_long.js';
import * as _w9cMod2 from '../wave9c_v2/c7_cloth_hair_high_long_ponytail.js';
import * as _w9cMod3 from '../wave9c_v2/c7_cloth_hair_high_swordsman_topknot.js';
import * as _w9cMod4 from '../wave9c_v2/c7_cloth_hair_shoulder_twin_braids.js';
import * as _w9cMod5 from '../wave9c_v2/c7_cloth_hair_straight_back_long.js';
import * as _w9cMod6 from '../wave9c_v2/c7_cloth_hair_twin_loop_ear_plaits.js';
import * as _w9cMod7 from '../wave9c_v2/c7_cloth_hair_wavy_flowing_locks.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c7_cloth_hair_braided_silk_plait: _w9cMod0,
  c7_cloth_hair_choppy_bangs_long: _w9cMod1,
  c7_cloth_hair_high_long_ponytail: _w9cMod2,
  c7_cloth_hair_high_swordsman_topknot: _w9cMod3,
  c7_cloth_hair_shoulder_twin_braids: _w9cMod4,
  c7_cloth_hair_straight_back_long: _w9cMod5,
  c7_cloth_hair_twin_loop_ear_plaits: _w9cMod6,
  c7_cloth_hair_wavy_flowing_locks: _w9cMod7,
});

import { applyWave11cGarments } from '../wave11c_v2/wire.js';
import * as _w11cMod0 from '../wave11c_v2/c7_cloth_hem_bias_leather_tasset.js';
import * as _w11cMod1 from '../wave11c_v2/c7_cloth_sash_belted_long_streamers.js';
import * as _w11cMod2 from '../wave11c_v2/c7_cloth_sash_draped_blessing_stole.js';
import * as _w11cMod3 from '../wave11c_v2/c7_cloth_sash_twin_waist_ribbons.js';
const _WAVE11C_V2_OVERRIDES = Object.freeze({
  c7_cloth_hem_bias_leather_tasset: _w11cMod0,
  c7_cloth_sash_belted_long_streamers: _w11cMod1,
  c7_cloth_sash_draped_blessing_stole: _w11cMod2,
  c7_cloth_sash_twin_waist_ribbons: _w11cMod3,
});

import { applyWave15aV2Entries } from '../wave15a_v2/wire.js';
import * as _w15aMod0 from '../wave15a_v2/c7_cloth_cloak_ash_linen.js';
import * as _w15aMod1 from '../wave15a_v2/c7_cloth_cape_twin_clasp_cavalry.js';
import * as _w15aMod2 from '../wave15a_v2/c7_cloth_tail_brocade_formal_train.js';
import * as _w15aMod3 from '../wave15a_v2/c7_cloth_hem_wrapped_linen_sarong.js';
import * as _w15aMod4 from '../wave15a_v2/c7_cloth_scarf_hemp_sandwrap.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c7_cloth_cloak_ash_linen: _w15aMod0,
  c7_cloth_cape_twin_clasp_cavalry: _w15aMod1,
  c7_cloth_tail_brocade_formal_train: _w15aMod2,
  c7_cloth_hem_wrapped_linen_sarong: _w15aMod3,
  c7_cloth_scarf_hemp_sandwrap: _w15aMod4,
});

import { applyWave15bGarments } from '../wave15b_v2/wire.js';
import * as _w15bMod0 from '../wave15b_v2/c7_cloth_cape_crimson_velvet.js';
import * as _w15bMod1 from '../wave15b_v2/c7_cloth_cloak_homespun_hunter.js';
import * as _w15bMod2 from '../wave15b_v2/c7_cloth_cloak_rainproof_oilskin.js';
import * as _w15bMod3 from '../wave15b_v2/c7_cloth_hem_traveler_short_kirtle.js';
import * as _w15bMod4 from '../wave15b_v2/c7_cloth_sash_knight_shoulder_baldric.js';
import * as _w15bMod5 from '../wave15b_v2/c7_cloth_scarf_plaid_neckwarmer.js';
import * as _w15bMod6 from '../wave15b_v2/c7_cloth_tail_huntcoat_split_hem.js';
import * as _w15bMod7 from '../wave15b_v2/c7_cloth_tail_twin_slit_robe.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c7_cloth_cape_crimson_velvet: _w15bMod0,
  c7_cloth_cloak_homespun_hunter: _w15bMod1,
  c7_cloth_cloak_rainproof_oilskin: _w15bMod2,
  c7_cloth_hem_traveler_short_kirtle: _w15bMod3,
  c7_cloth_sash_knight_shoulder_baldric: _w15bMod4,
  c7_cloth_scarf_plaid_neckwarmer: _w15bMod5,
  c7_cloth_tail_huntcoat_split_hem: _w15bMod6,
  c7_cloth_tail_twin_slit_robe: _w15bMod7,
});

import { applyWave15cGarments } from '../wave15c_v2/wire.js';
import * as _w15cMod0 from '../wave15c_v2/c7_cloth_cape_furtrim_snowfield.js';
import * as _w15cMod1 from '../wave15c_v2/c7_cloth_cape_goldtassel_ceremonial.js';
import * as _w15cMod2 from '../wave15c_v2/c7_cloth_cloak_shadowweave_night.js';
import * as _w15cMod3 from '../wave15c_v2/c7_cloth_hem_heavy_armor_underskirt.js';
import * as _w15cMod4 from '../wave15c_v2/c7_cloth_hem_pleated_battle_skirt.js';
import * as _w15cMod5 from '../wave15c_v2/c7_cloth_sash_apothecary_sleeve_ties.js';
import * as _w15cMod6 from '../wave15c_v2/c7_cloth_scarf_long_wool.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c7_cloth_cape_furtrim_snowfield: _w15cMod0,
  c7_cloth_cape_goldtassel_ceremonial: _w15cMod1,
  c7_cloth_cloak_shadowweave_night: _w15cMod2,
  c7_cloth_hem_heavy_armor_underskirt: _w15cMod3,
  c7_cloth_hem_pleated_battle_skirt: _w15cMod4,
  c7_cloth_sash_apothecary_sleeve_ties: _w15cMod5,
  c7_cloth_scarf_long_wool: _w15cMod6,
});

export const SOFT_CLOTH_ENTRIES = applyWave15cGarments(
  applyWave15bGarments(
  applyWave15aV2Entries(
  applyWave11cGarments(
    applyWave9cV2Entries(
      Object.freeze(
        ALL_SOFT_CLOTH_SPECS.map((spec) =>
          upgradeSoftClothPart2Entry(upgradeSoftClothPart1Entry(createSoftClothWardrobeEntry(spec)))
        )
      ),
      _WAVE9C_V2_OVERRIDES
    ),
    _WAVE11C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
);

export { SOFT_CLOTH_SHARED_MATERIAL_KEYS, parseDyeHex };

const activePackDisposers = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_route_c_soft_cloth_parts',
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: SOFT_CLOTH_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: SOFT_CLOTH_ENTRIES,

  async load(scope) {
    const instances = SOFT_CLOTH_ENTRIES.map((entry) => entry.createInstance());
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
      packId: 'pack_c7_route_c_soft_cloth_parts',
      entries: SOFT_CLOTH_ENTRIES,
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
    for (const entry of SOFT_CLOTH_ENTRIES) {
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
