/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/index.js
 * Round C6 Agent 3 Lazy-Loadable Asset Pack:
 * `pack_c6_route_c_cloaks_hair_expressions` (domain: 'wardrobe').
 *
 * Exports 36 high-recognizability layered garments, scarves, hems, pauldrons,
 * travel hats, packs, ear/horn/facial accessories, and multi-style 3D hair clusters
 * pre-equipped with Route C hybrid rendering metadata (`hybridRenderHints`) and
 * dual-channel dye masks (`dyeMaskChannels`).
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ROUTE_C_SHARED_MATERIAL_KEYS,
  buildRouteCVisualHandle,
  parseDyeHex,
} from './routeCVoxelMesher.js';
import { CLOAKS_AND_GEAR_SPECS } from './sculptorsCloaksAndGear.js';
import { FACE_AND_HAIR_SPECS } from './sculptorsFaceAndHair.js';
import { upgradeRouteCPart1Entry } from './mastercraftPart1.js';
import { upgradeRouteCPart2Entry } from './mastercraftPart2.js';

export const ROUTE_C_POLITY_IDS = Object.freeze([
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

function freezeHybridRenderHints(raw) {
  return Object.freeze({
    routeVersion: raw.routeVersion,
    softClothZones: Object.freeze(
      raw.softClothZones.map((zone) =>
        Object.freeze({
          zoneId: zone.zoneId,
          anchorBoneId: zone.anchorBoneId,
          swingWeightRange: Object.freeze([zone.swingWeightRange[0], zone.swingWeightRange[1]]),
          stiffness: zone.stiffness,
          damping: zone.damping,
          windResponse: zone.windResponse,
        })
      )
    ),
    anchorSockets: Object.freeze([...raw.anchorSockets]),
    expressionBlendTags: Object.freeze([...raw.expressionBlendTags]),
    expressionSlotMask: Object.freeze([...raw.expressionSlotMask]),
    materialFinish: raw.materialFinish,
    dualDyeMaskReady: Boolean(raw.dualDyeMaskReady),
  });
}

function createRouteCWardrobeEntry(spec) {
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
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 146 : 34,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([ROUTE_C_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([ROUTE_C_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([ROUTE_C_SHARED_MATERIAL_KEYS[1]]),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const dyeMaskChannels = Object.freeze({
    primaryChannel: spec.defaultPrimaryDyeId,
    secondaryChannel: spec.defaultSecondaryDyeId,
    fixedTrimChannel: ROUTE_C_SHARED_MATERIAL_KEYS[1],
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

  const hybridRenderHints = freezeHybridRenderHints(spec.hybridRenderHints);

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
    sharedMaterialKeys: ROUTE_C_SHARED_MATERIAL_KEYS,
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
        maskedNameZh: `未整理的${spec.name}`,
        maskedLoreZh: '收纳在旅人行囊里的穿戴物件，拂去浮尘即可看清针脚与扣件做工。',
        apparentRarity: 'common',
        disguisedStats: { slot: spec.slot, shellLayer: spec.shellLayer },
        suspiciousAuraHintZh: '走线扎实平整，扣件磨损自然',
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
        },
        passivePowers: [`route_c_ready_${spec.slot}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    return buildRouteCVisualHandle(frozenSpec, ctx);
  }

  return Object.freeze({
    id: spec.id,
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

const ALL_ROUTE_C_SPECS = [...CLOAKS_AND_GEAR_SPECS, ...FACE_AND_HAIR_SPECS];

import { applyWave9cV2Entries } from '../wave9c_v2/wire.js';
import * as _w9cMod0 from '../wave9c_v2/c6_rc_hair_fluffy_curled_bun.js';
import * as _w9cMod1 from '../wave9c_v2/c6_rc_hair_high_ponytail.js';
import * as _w9cMod2 from '../wave9c_v2/c6_rc_hair_shoulder_long.js';
import * as _w9cMod3 from '../wave9c_v2/c6_rc_hair_sidepart_fringe.js';
import * as _w9cMod4 from '../wave9c_v2/c6_rc_hair_twin_braids.js';
import * as _w9cMod5 from '../wave9c_v2/c6_rc_hair_wavy_short.js';
import * as _w9cMod6 from '../wave9c_v2/c6_rc_hair_wolftail_shag.js';
import * as _w9cMod7 from '../wave9c_v2/c6_rc_hair_woodpin_updo.js';
import * as _w9cMod8 from '../wave9c_v2/c6_rc_hem_slit_robe_skirt.js';
import * as _w9cMod9 from '../wave9c_v2/c6_rc_hem_pleated_battle_kilt.js';
import * as _w9cMod10 from '../wave9c_v2/c6_rc_hat_feathered_hunter.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c6_rc_hair_fluffy_curled_bun: _w9cMod0,
  c6_rc_hair_high_ponytail: _w9cMod1,
  c6_rc_hair_shoulder_long: _w9cMod2,
  c6_rc_hair_sidepart_fringe: _w9cMod3,
  c6_rc_hair_twin_braids: _w9cMod4,
  c6_rc_hair_wavy_short: _w9cMod5,
  c6_rc_hair_wolftail_shag: _w9cMod6,
  c6_rc_hair_woodpin_updo: _w9cMod7,
  c6_rc_hem_slit_robe_skirt: _w9cMod8,
  c6_rc_hem_pleated_battle_kilt: _w9cMod9,
  c6_rc_hat_feathered_hunter: _w9cMod10,
});

import { applyWave10cV2Entries } from '../wave10c_v2/wire.js';
import * as _w10cMod0 from '../wave10c_v2/c6_rc_pauldron_single_iron.js';
import * as _w10cMod1 from '../wave10c_v2/c6_rc_hem_trimmed_tabard.js';
import * as _w10cMod2 from '../wave10c_v2/c6_rc_hat_widebrim_travel.js';
import * as _w10cMod3 from '../wave10c_v2/c6_rc_ear_brass_drop.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c6_rc_pauldron_single_iron: _w10cMod0,
  c6_rc_hem_trimmed_tabard: _w10cMod1,
  c6_rc_hat_widebrim_travel: _w10cMod2,
  c6_rc_ear_brass_drop: _w10cMod3,
});

import { applyWave15aV2Entries } from '../wave15a_v2/wire.js';
import * as _w15aMod0 from '../wave15a_v2/c6_rc_cloak_oilskin_cape.js';
import * as _w15aMod1 from '../wave15a_v2/c6_rc_cloak_ironclasp_travel.js';
import * as _w15aMod2 from '../wave15a_v2/c6_rc_scarf_plaid_wrap.js';
import * as _w15aMod3 from '../wave15a_v2/c6_rc_pack_oxhide_rucksack.js';
import * as _w15aMod4 from '../wave15a_v2/c6_rc_mask_half_carved_wood.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c6_rc_cloak_oilskin_cape: _w15aMod0,
  c6_rc_cloak_ironclasp_travel: _w15aMod1,
  c6_rc_scarf_plaid_wrap: _w15aMod2,
  c6_rc_pack_oxhide_rucksack: _w15aMod3,
  c6_rc_mask_half_carved_wood: _w15aMod4,
});

import { applyWave15bGarments } from '../wave15b_v2/wire.js';
import * as _w15bMod0 from '../wave15b_v2/c6_rc_cloak_ash_wool.js';
import * as _w15bMod1 from '../wave15b_v2/c6_rc_cloak_short_hunt_cape.js';
import * as _w15bMod2 from '../wave15b_v2/c6_rc_cloak_snowguard_great.js';
import * as _w15bMod3 from '../wave15b_v2/c6_rc_gorget_boiled_leather.js';
import * as _w15bMod4 from '../wave15b_v2/c6_rc_mask_crowbeak_leather.js';
import * as _w15bMod5 from '../wave15b_v2/c6_rc_scarf_chunky_wool.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c6_rc_cloak_ash_wool: _w15bMod0,
  c6_rc_cloak_short_hunt_cape: _w15bMod1,
  c6_rc_cloak_snowguard_great: _w15bMod2,
  c6_rc_gorget_boiled_leather: _w15bMod3,
  c6_rc_mask_crowbeak_leather: _w15bMod4,
  c6_rc_scarf_chunky_wool: _w15bMod5,
});

import { applyWave15cV2Entries } from '../wave15c_v2/wire.js';
import * as _w15cMod0 from '../wave15c_v2/c6_rc_cloak_double_capelet.js';
import * as _w15cMod1 from '../wave15c_v2/c6_rc_cloak_fur_collar_mantle.js';
import * as _w15cMod2 from '../wave15c_v2/c6_rc_cloak_starweave_mage.js';
import * as _w15cMod3 from '../wave15c_v2/c6_rc_ear_cyan_crystal_stud.js';
import * as _w15cMod4 from '../wave15c_v2/c6_rc_mask_ironmesh_guard.js';
import * as _w15cMod5 from '../wave15c_v2/c6_rc_pack_march_bedroll.js';
import * as _w15cMod6 from '../wave15c_v2/c6_rc_pauldron_hide_mantle.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c6_rc_cloak_double_capelet: _w15cMod0,
  c6_rc_cloak_fur_collar_mantle: _w15cMod1,
  c6_rc_cloak_starweave_mage: _w15cMod2,
  c6_rc_ear_cyan_crystal_stud: _w15cMod3,
  c6_rc_mask_ironmesh_guard: _w15cMod4,
  c6_rc_pack_march_bedroll: _w15cMod5,
  c6_rc_pauldron_hide_mantle: _w15cMod6,
});

import { applyWave17bV2Entries } from '../wave17b_v2/wire.js';
import * as _w17bMod0 from '../wave17b_v2/c6_rc_face_angled_eyepatch.js';
import * as _w17bMod1 from '../wave17b_v2/c6_rc_horn_carved_cuff.js';
import * as _w17bMod2 from '../wave17b_v2/c6_rc_horn_twin_buckle_trim.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c6_rc_face_angled_eyepatch: _w17bMod0,
  c6_rc_horn_carved_cuff: _w17bMod1,
  c6_rc_horn_twin_buckle_trim: _w17bMod2,
});

export const ROUTE_C_ENTRIES = applyWave17bV2Entries(
  applyWave15cV2Entries(
  applyWave15bGarments(
  applyWave15aV2Entries(
  applyWave10cV2Entries(
    applyWave9cV2Entries(
      Object.freeze(
        ALL_ROUTE_C_SPECS.map((spec) =>
          upgradeRouteCPart2Entry(
            upgradeRouteCPart1Entry(createRouteCWardrobeEntry(spec), spec),
            spec
          )
        )
      ),
      _WAVE9C_V2_OVERRIDES
    ),
    _WAVE10C_V2_OVERRIDES
  ),
  _WAVE15A_V2_OVERRIDES
),
  _WAVE15B_V2_OVERRIDES
),
  _WAVE15C_V2_OVERRIDES
),
  _WAVE17B_V2_OVERRIDES
);

export { ROUTE_C_SHARED_MATERIAL_KEYS, parseDyeHex };

const activePackDisposers = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_route_c_cloaks_hair_expressions',
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: ROUTE_C_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ROUTE_C_ENTRIES,

  async load(scope) {
    const instances = ROUTE_C_ENTRIES.map((entry) => entry.createInstance());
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
      packId: 'pack_c6_route_c_cloaks_hair_expressions',
      entries: ROUTE_C_ENTRIES,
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
    for (const entry of ROUTE_C_ENTRIES) {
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
