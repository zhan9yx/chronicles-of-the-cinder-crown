/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/index.js
 * Wave 8 Track C Round C11 + Resculpt Wave R2-08: `pack_c11_carriages_ships_and_airships`
 *
 * 28 open-world land, sea, and sky transportation vehicles & trade-caravan assets
 * (domain: 'maritime', ID prefix `c11_veh_`, iconRecipe prefix `icon_c11_veh_`):
 *   1. 10 Land Caravan Wagons, Noble Coaches, Stagecoaches & Mountain Sleds
 *   2. 10 Oceangoing Ships, Clinker Keel Longships & Inland River Craft
 *   3. 8 Small Magitech Airships, Hot-Air Aerostats, Gliders & Vertical Hoist Cabins
 *
 * Strict hygiene:
 * - Only 4-level relative imports to PolymorphicBaseClasses.js, validators.js, and local ./ modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives, zero banned IP/jargon terms,
 *   and zero top-level object3D/geometry allocations.
 */

import { upgradeTransportPart1Entry } from './mastercraftPart1.js';
import { upgradeTransportPart2Entry } from './mastercraftPart2.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  SeafaringVesselArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  LAND_CARRIAGES_SPECS,
  sculptLandCarriageOrSled,
} from './landCarriagesSculptors.js';
import {
  SEAFARING_VESSELS_SPECS,
  sculptSeafaringVessel,
} from './seafaringVesselsSculptors.js';
import {
  SKY_AIRSHIPS_SPECS,
  sculptSkyAirshipOrAerostat,
} from './skyAirshipsSculptors.js';
import {
  SHARED_VEHICLE_MATERIALS,
  buildVehicleInteractionSockets,
  buildVehicleVisualHandle,
} from './vehicleVoxelEngine.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_steam_paddlewheel_riverboat.js';
import * as _p6aMod0 from './p6a_c11_veh_single_axle_mail_gig.js';
import * as _w7Ves0 from './standalone/w7_vessel_c11_veh_biplane_balsa_patrolcraft.js';
import * as _w7Ves1 from './standalone/w7_vessel_c11_veh_canopied_blackawn_ferry.js';
import * as _w7Ves2 from './standalone/w7_vessel_c11_veh_catamaran_coral_fishingboat.js';
import * as _w7Ves3 from './standalone/w7_vessel_c11_veh_cliffcrosser_sail_glider.js';
import * as _w7Ves4 from './standalone/w7_vessel_c11_veh_copperanvil_gear_scoutcraft.js';
import * as _w7Ves5 from './standalone/w7_vessel_c11_veh_deepwater_salvage_winchship.js';
import * as _w7Ves6 from './standalone/w7_vessel_c11_veh_deepwell_vertical_hoistpod.js';
import * as _w7Ves7 from './standalone/w7_vessel_c11_veh_double_row_stagecoach.js';
import * as _w7Ves8 from './standalone/w7_vessel_c11_veh_gilded_noble_carriage.js';
import * as _w7Ves9 from './standalone/w7_vessel_c11_veh_greysail_brigantine_clipper.js';
import * as _w7Ves10 from './standalone/w7_vessel_c11_veh_highalt_sounding_aerostat.js';
import * as _w7Ves11 from './standalone/w7_vessel_c11_veh_ironthorn_heavy_caisson.js';
import * as _w7Ves12 from './standalone/w7_vessel_c11_veh_lighthouse_patrol_cutter.js';
import * as _w7Ves13 from './standalone/w7_vessel_c11_veh_northern_dog_timber_sled.js';
import * as _w7Ves14 from './standalone/w7_vessel_c11_veh_northland_keel_longship.js';
import * as _w7Ves15 from './standalone/w7_vessel_c11_veh_oceangoing_threemast_galleon.js';
import * as _w7Ves16 from './standalone/w7_vessel_c11_veh_silverlake_painted_pleasureboat.js';
import * as _w7Ves17 from './standalone/w7_vessel_c11_veh_striped_silk_aerostat.js';
import * as _w7Ves18 from './standalone/w7_vessel_c11_veh_twinprop_magitech_airship.js';

export { LAND_CARRIAGES_SPECS, SEAFARING_VESSELS_SPECS, SKY_AIRSHIPS_SPECS };

export const NINE_POLITY_IDS = Object.freeze([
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
  'SeafaringVesselArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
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
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createPolymorphicVehicleInstance(entry, spec) {
  if (spec.baseClass === 'SeafaringVesselArchetypeBase') {
    const inst = new SeafaringVesselArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      propulsionRigType: spec.propulsionRigType,
      draftDepthM: spec.draftDepthM,
      hullLengthM: spec.hullLengthM,
      beamWidthM: spec.beamWidthM,
      baseCruiseSpeedMps: spec.cruiseSpeedMps,
      maxHullDurability: 140 + spec.rarityTier * 50,
      voxelSize: spec.voxelSizeMeters,
      logisticsSpec: {
        cargoCapacityKg: 600 + spec.rarityTier * 450,
        cargoHoldSlots: 12 + spec.rarityTier * 6,
        freshWaterCapacityLiters: 140 + spec.rarityTier * 60,
        rationCapacityUnits: 90 + spec.rarityTier * 40,
      },
    });
    inst.discoveryMeta = entry.discoveryMeta;
    return inst;
  }

  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    icon: entry.iconRecipe.recipeId,
    tags: [...entry.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.guildRank || 'D',
    appraisalDifficultyDc: 9 + spec.rarityTier,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: entry.name,
      maskedLoreZh: entry.lore,
      apparentRarity: 'uncommon',
      disguisedStats: { transportTier: spec.rarityTier },
      suspiciousAuraHintZh: '车轴铆钉与木骨架工艺精良的远行载具。',
    },
    revealedTrueState: {
      trueNameZh: entry.name,
      trueLoreZh: entry.lore,
      alignmentAspect: 'blessed',
      trueRarity: spec.rarityTier >= 4 ? 'epic' : 'rare',
      trueStats: { transportTier: spec.rarityTier, blueprintReady: 1 },
      passivePowers: ['freeport_caravan_expedition'],
    },
  });
  inst.discoveryMeta = entry.discoveryMeta;
  return inst;
}

function createVehicleEntry(spec, realmGroup) {
  const cap = ASSET_BUDGETS[spec.category];
  const sharedMats = SHARED_VEHICLE_MATERIALS[spec.category];
  const vs = spec.voxelSizeMeters;
  const isSubmergedWatercraft = realmGroup === 'seafaring';
  const visualDraft = spec.visualDraftM ?? spec.draftDepthM;

  const halfX = round4(spec.grid.sx * vs * 0.5);
  const halfZ = round4(spec.grid.sz * vs * 0.5);
  const minY = isSubmergedWatercraft ? round4(-visualDraft) : 0;
  const maxY = round4(minY + spec.grid.sy * vs);

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfX, y: minY, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: spec.category,
      bounds: Object.freeze({
        min: Object.freeze({ x: -halfX, y: minY, z: -halfZ }),
        max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
      }),
    }),
  ]);

  const deckY = isSubmergedWatercraft ? Math.min(0.85, round4(maxY * 0.45)) : 0.75;
  const interactionSockets = buildVehicleInteractionSockets(
    spec.id,
    halfX,
    halfZ,
    deckY,
    spec.baseClass === 'SeafaringVesselArchetypeBase'
  );

  const i18nKey = `pack.c11.maritime.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.maritime.${spec.id}.lore`;
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: sharedMats.length,
    sharedMaterialKeys: sharedMats,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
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

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'maritime',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    ...(isSubmergedWatercraft ? { allowSubmergedBelowZero: true } : {}),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance() {
      return createPolymorphicVehicleInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      let vol;
      if (realmGroup === 'land') {
        vol = sculptLandCarriageOrSled(spec);
      } else if (realmGroup === 'seafaring') {
        vol = sculptSeafaringVessel(spec);
      } else {
        vol = sculptSkyAirshipOrAerostat(spec);
      }
      return buildVehicleVisualHandle(entry, vol, ctx, {
        realmGroup,
        rarityTier: spec.rarityTier,
        hubAnchorTag: 'hub_grand_freeport',
      });
    },
  };

  return Object.freeze(entry);
}

export const LAND_CARRIAGE_ENTRIES = Object.freeze(
  LAND_CARRIAGES_SPECS.map((s) => masterEntry(createVehicleEntry(s, 'land')))
);

export const SEAFARING_VESSEL_ENTRIES = Object.freeze(
  SEAFARING_VESSELS_SPECS.map((s) => masterEntry(createVehicleEntry(s, 'seafaring')))
);

export const SKY_AIRSHIP_ENTRIES = Object.freeze(
  SKY_AIRSHIPS_SPECS.map((s) => masterEntry(createVehicleEntry(s, 'sky')))
);

export const ALL_TRANSPORT_ENTRIES = Object.freeze([
  ...LAND_CARRIAGE_ENTRIES,
  ...SEAFARING_VESSEL_ENTRIES,
  ...SKY_AIRSHIP_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c11_carriages_ships_and_airships',
  packVersion: '1.0.0',
  domain: 'maritime',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ALL_TRANSPORT_ENTRIES,

  async load(resourceScope = null) {
    // Lazy: no buildVisual() on load; geometry is built on demand per entry.
    const instances = ALL_TRANSPORT_ENTRIES.map((entry) =>
      Object.freeze({
        id: entry.id,
        category: entry.category,
        baseClass: entry.baseClass,
        rarityTier: entry.discoveryMeta.rarityTier,
        instance: entry.createInstance(),
      })
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (resourceScope && !resourceScope.disposed && typeof resourceScope.onDispose === 'function') {
      resourceScope.onDispose(disposeLoaded);
    }

    return Object.freeze({
      packId: 'pack_c11_carriages_ships_and_airships',
      packVersion: '1.0.0',
      domain: 'maritime',
      entryCount: ALL_TRANSPORT_ENTRIES.length,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },
});

export function verifyTransportPackContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  c11_veh_steam_paddlewheel_riverboat: Object.freeze({ mod: _p3Mod0, vs: 0.04, span: Object.freeze([96, 120, 192]), bounds: Object.freeze({ min: Object.freeze({ x: -1.78, y: 0.0, z: -3.66 }), max: Object.freeze({ x: 1.78, y: 4.6, z: 3.66 }) }), kineticParts: [] }),
  c11_veh_single_axle_mail_gig: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([72, 58, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9844, y: 0, z: -1.3438 }), max: Object.freeze({ x: 0.9844, y: 1.6875, z: 1.3438 }) }) }),
  c11_veh_biplane_balsa_patrolcraft: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([53, 63, 224]), bounds: Object.freeze({ min: Object.freeze({ x: -1.6563, y: 0, z: -7 }), max: Object.freeze({ x: 1.6563, y: 3.9375, z: 7 }) }) }),
  c11_veh_canopied_blackawn_ferry: Object.freeze({ mod: _w7Ves1, vs: 0.0625, span: Object.freeze([45, 63, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -1.4063, y: 0, z: -4 }), max: Object.freeze({ x: 1.4063, y: 3.9375, z: 4 }) }) }),
  c11_veh_catamaran_coral_fishingboat: Object.freeze({ mod: _w7Ves2, vs: 0.0625, span: Object.freeze([85, 127, 256]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6563, y: 0, z: -8 }), max: Object.freeze({ x: 2.6563, y: 7.9375, z: 8 }) }) }),
  c11_veh_cliffcrosser_sail_glider: Object.freeze({ mod: _w7Ves3, vs: 0.0625, span: Object.freeze([166, 65, 256]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1875, y: 0, z: -8 }), max: Object.freeze({ x: 5.1875, y: 4.0625, z: 8 }) }) }),
  c11_veh_copperanvil_gear_scoutcraft: Object.freeze({ mod: _w7Ves4, vs: 0.0625, span: Object.freeze([76, 76, 288]), bounds: Object.freeze({ min: Object.freeze({ x: -2.375, y: 0, z: -9 }), max: Object.freeze({ x: 2.375, y: 4.75, z: 9 }) }) }),
  c11_veh_deepwater_salvage_winchship: Object.freeze({ mod: _w7Ves5, vs: 0.0625, span: Object.freeze([120, 163, 464]), bounds: Object.freeze({ min: Object.freeze({ x: -3.75, y: 0, z: -14.5 }), max: Object.freeze({ x: 3.75, y: 10.1875, z: 14.5 }) }) }),
  c11_veh_deepwell_vertical_hoistpod: Object.freeze({ mod: _w7Ves6, vs: 0.0625, span: Object.freeze([57, 79, 208]), bounds: Object.freeze({ min: Object.freeze({ x: -1.7813, y: 0, z: -6.5 }), max: Object.freeze({ x: 1.7813, y: 4.9375, z: 6.4688 }) }) }),
  c11_veh_double_row_stagecoach: Object.freeze({ mod: _w7Ves7, vs: 0.0625, span: Object.freeze([34, 46, 85]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0625, y: 0, z: -2.6563 }), max: Object.freeze({ x: 1.0625, y: 2.875, z: 2.6563 }) }) }),
  c11_veh_gilded_noble_carriage: Object.freeze({ mod: _w7Ves8, vs: 0.0625, span: Object.freeze([34, 47, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0625, y: 0, z: -2.5313 }), max: Object.freeze({ x: 1.0625, y: 2.9375, z: 2.5313 }) }) }),
  c11_veh_greysail_brigantine_clipper: Object.freeze({ mod: _w7Ves9, vs: 0.0625, span: Object.freeze([165, 327, 480]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1563, y: 0, z: -15 }), max: Object.freeze({ x: 5.1563, y: 20.4375, z: 15 }) }) }),
  c11_veh_highalt_sounding_aerostat: Object.freeze({ mod: _w7Ves10, vs: 0.0625, span: Object.freeze([49, 93, 288]), bounds: Object.freeze({ min: Object.freeze({ x: -1.5313, y: 0, z: -9 }), max: Object.freeze({ x: 1.5313, y: 5.8125, z: 9 }) }) }),
  c11_veh_ironthorn_heavy_caisson: Object.freeze({ mod: _w7Ves11, vs: 0.0625, span: Object.freeze([34, 42, 75]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0625, y: 0, z: -2.3438 }), max: Object.freeze({ x: 1.0625, y: 2.625, z: 2.3438 }) }) }),
  c11_veh_lighthouse_patrol_cutter: Object.freeze({ mod: _w7Ves12, vs: 0.0625, span: Object.freeze([77, 251, 288]), bounds: Object.freeze({ min: Object.freeze({ x: -2.4063, y: 0, z: -9 }), max: Object.freeze({ x: 2.4063, y: 15.6875, z: 9 }) }) }),
  c11_veh_northern_dog_timber_sled: Object.freeze({ mod: _w7Ves13, vs: 0.0625, span: Object.freeze([32, 21, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1, y: 0, z: -2.375 }), max: Object.freeze({ x: 1, y: 1.3125, z: 2.375 }) }) }),
  c11_veh_northland_keel_longship: Object.freeze({ mod: _w7Ves14, vs: 0.0625, span: Object.freeze([83, 127, 256]), bounds: Object.freeze({ min: Object.freeze({ x: -2.5938, y: 0, z: -8 }), max: Object.freeze({ x: 2.5938, y: 7.9375, z: 8 }) }) }),
  c11_veh_oceangoing_threemast_galleon: Object.freeze({ mod: _w7Ves15, vs: 0.0625, span: Object.freeze([197, 395, 736]), bounds: Object.freeze({ min: Object.freeze({ x: -6.1563, y: 0, z: -21 }), max: Object.freeze({ x: 6.1563, y: 24.6875, z: 25 }) }) }),
  c11_veh_silverlake_painted_pleasureboat: Object.freeze({ mod: _w7Ves16, vs: 0.0625, span: Object.freeze([44, 64, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -1.375, y: 0, z: -4.5 }), max: Object.freeze({ x: 1.375, y: 4, z: 4.5 }) }) }),
  c11_veh_striped_silk_aerostat: Object.freeze({ mod: _w7Ves17, vs: 0.0625, span: Object.freeze([72, 96, 320]), bounds: Object.freeze({ min: Object.freeze({ x: -2.25, y: 0, z: -10 }), max: Object.freeze({ x: 2.25, y: 6, z: 10 }) }) }),
  c11_veh_twinprop_magitech_airship: Object.freeze({ mod: _w7Ves18, vs: 0.0625, span: Object.freeze([80, 104, 384]), bounds: Object.freeze({ min: Object.freeze({ x: -2.5, y: 0, z: -12 }), max: Object.freeze({ x: 2.5, y: 6.5, z: 12 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

function masterEntry(entry) {
  return upgradeTransportPart2Entry(upgradeTransportPart1Entry(entry));
}
