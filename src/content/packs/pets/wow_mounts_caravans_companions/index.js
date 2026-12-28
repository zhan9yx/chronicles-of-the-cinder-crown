/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/index.js
 * Round C6 Agent 8 / Resculpt Wave R1-07 (`pack_c6_wow_mounts_caravans_companions`):
 * 24 Multi-Style Mounts, Merchant Caravan Wagons, Airborne Sky Skiff & Ecological Companions.
 *
 * Domain: `'pets'` across pack and all 24 entries (`craftTier: 'v2_sculpted'`).
 * Polymorphic Base Classes Used:
 * - `NaturalFaunaSizeTierArchetypeBase` (6 natural mounts & pack beasts, `category: 'fauna'`)
 * - `TameablePetArchetypeBase` (6 natural companion pets, `category: 'pet'`)
 * - `ArticulatedCreatureSculptBase` (8 barded fantasy mounts & familiars, `category: 'creature'`)
 * - `SeafaringVesselArchetypeBase` (4 merchant caravans, sky skiff & sled, `category: 'vessel'`)
 */

import {
  ArticulatedCreatureSculptBase,
  NaturalFaunaSizeTierArchetypeBase,
  SeafaringVesselArchetypeBase,
  TameablePetArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  MOUNT_CARAVAN_SPECS,
  NINE_POLITY_IDS,
} from './mountCaravanCatalog.js';
import { SCULPTOR_DISPATCH } from './mountCaravanSculptors.js';
import {
  SHARED_MOUNT_CARAVAN_MATERIALS,
  buildMountCaravanVisualHandle,
} from './voxelMountCaravanMesher.js';
import { upgradeMountCompanionPart1Entry } from './mastercraftPart1.js';
import { upgradeMountCompanionPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_ash_feather_wood_owl.js';
import * as _p2Mod1 from './b6_p2_dapple_saddle_horse.js';
import * as _p2Mod2 from './b6_p2_magma_saddle_drake.js';
import * as _p2Mod3 from './b6_p2_short_leg_hound.js';
import * as _p2Mod4 from './b6_p2_stormfeather_hippogriff.js';
import * as _p2Mod5 from './b6_p2_strider_featherbeast.js';
import * as _p3Mod0 from './p3f_amber_ooze_companion.js';
import * as _p3Mod1 from './p3f_antlered_stag_mount.js';
import * as _p3Mod2 from './p3f_barded_warhorse.js';
import * as _p3Mod3 from './p3f_crystal_shell_crab.js';
import * as _p3Mod4 from './p3f_highland_pack_yak.js';
import * as _p3Mod5 from './p3f_ironhorn_battle_ram.js';
import * as _p3Mod6 from './p3f_nightshade_panther.js';
import * as _p3Mod7 from './p3f_northland_frost_wolf.js';
import * as _p3Mod8 from './p3f_russet_bush_fox.js';
import * as _p3Mod9 from './p3f_sand_runner_lizard.js';
import * as _p3Mod10 from './p3f_snowfield_white_ermine.js';
import * as _p3Mod11 from './p3f_tabby_hearth_cat.js';
import * as _p3Mod12 from './p3f_twin_hump_pack_camel.js';
import * as _p3Mod13 from './p3f_verdant_gel_familiar.js';
import * as _w7Ves0 from './standalone/w7_vessel_c6_mnt_aether_sky_skiff.js';

export { NINE_POLITY_IDS };

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'NaturalFaunaSizeTierArchetypeBase',
  'TameablePetArchetypeBase',
  'ArticulatedCreatureSculptBase',
  'SeafaringVesselArchetypeBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function createPolymorphicEntryInstance(entry, spec) {
  if (spec.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
    return new NaturalFaunaSizeTierArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      voxelSize: spec.voxelSizeMeters,
      habitatMedium: spec.habitatMedium,
      dietType: spec.dietType,
      enforcePlainNaming: true,
    });
  }

  if (spec.baseClass === 'TameablePetArchetypeBase') {
    const ps = spec.petSpec;
    return new TameablePetArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      petSpeciesKey: entry.id,
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      voxelSize: spec.voxelSizeMeters,
      habitatMedium: spec.habitatMedium,
      dietType: spec.dietType,
      enforcePlainNaming: true,
      favoriteBaits: ps.favoriteBaits.map((b) => ({ ...b })),
      dislikedBaitIds: [...ps.dislikedBaitIds],
      followGaitSpec: {
        gaitStyle: ps.gaitStyle,
        idealFollowDistM: 1.75,
        catchUpSprintDistM: 5.2,
        strideFreqHz: 3.4,
        bobAmplitudeM: 0.045,
        canBoardSeafaringVessel: true,
      },
      fieldSpecialtySpec: {
        specialtyType: ps.specialtyType,
        detectionRadiusM: 14.0,
        cooldownSec: 32,
        baseSkillCheckBonus: 3,
        cueActionZh: ps.cueActionZh,
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.14,
        pestAndRodentSuppressionPct: 0.72,
        nightBurglaryDeterrenceBonus: 0.3,
        preferredRestSlotType: 'pet_bed',
        idleShopBehaviorZh: ps.idleShopBehaviorZh,
      },
    });
  }

  if (spec.baseClass === 'ArticulatedCreatureSculptBase') {
    return new ArticulatedCreatureSculptBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      rigCategory: spec.rigCategory,
      voxelSize: spec.voxelSizeMeters,
      combatStats: { ...spec.combatStats },
    });
  }

  if (spec.baseClass === 'SeafaringVesselArchetypeBase') {
    const vs = spec.vesselSpec;
    return new SeafaringVesselArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      propulsionRigType: vs.propulsionRigType,
      draftDepthM: vs.draftDepthM,
      hullLengthM: vs.hullLengthM,
      beamWidthM: vs.beamWidthM,
      baseCruiseSpeedMps: vs.baseCruiseSpeedMps,
      maxHullDurability: vs.maxHullDurability,
      voxelSize: spec.voxelSizeMeters,
      logisticsSpec: {
        cargoCapacityKg: vs.cargoCapacityKg,
        cargoHoldSlots: vs.cargoHoldSlots,
        freshWaterCapacityLiters: 180,
        rationCapacityUnits: 110,
        maxCrewAndCompanions: vs.maxCrewAndCompanions,
      },
    });
  }

  throw new Error(`Unsupported baseClass "${spec.baseClass}" for entry "${spec.id}"`);
}

function buildCreatureMetaIfRequired(spec) {
  if (spec.category !== 'fauna' && spec.category !== 'pet' && spec.category !== 'creature') {
    return undefined;
  }
  const plainCheck = validatePlainNaturalFaunaName(spec.name);
  return Object.freeze({
    rigCategory: spec.rigCategory,
    voxelSizeMeters: spec.voxelSizeMeters,
    sizeTier: spec.sizeTier || 'large_beast',
    plainNamingVerified: plainCheck.valid,
  });
}

function resolveStaticBounds(spec) {
  if (spec.bounds) {
    return {
      min: Object.freeze({
        x: round4(spec.bounds.min.x),
        y: round4(spec.bounds.min.y),
        z: round4(spec.bounds.min.z),
      }),
      max: Object.freeze({
        x: round4(spec.bounds.max.x),
        y: round4(spec.bounds.max.y),
        z: round4(spec.bounds.max.z),
      }),
    };
  }
  const halfX = round4((spec.grid.sx * spec.voxelSizeMeters) * 0.5);
  const halfZ = round4((spec.grid.sz * spec.voxelSizeMeters) * 0.5);
  const maxY = round4(spec.grid.sy * spec.voxelSizeMeters);
  return {
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  };
}

function freezeInteractionSockets(sockets = []) {
  return Object.freeze(
    sockets.map((s) =>
      Object.freeze({
        socketId: s.socketId,
        socketType: s.socketType,
        localPosition: Object.freeze({
          x: round4(s.localPosition.x),
          y: round4(s.localPosition.y),
          z: round4(s.localPosition.z),
        }),
        forward: Object.freeze({ x: 0, y: 0, z: 1 }),
      })
    )
  );
}

function createMountCaravanEntryDescriptor(spec) {
  const sculptFn = SCULPTOR_DISPATCH[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const staticBounds = resolveStaticBounds(spec);
  const cap = ASSET_BUDGETS[spec.category];
  const sharedMaterials = SHARED_MOUNT_CARAVAN_MATERIALS[spec.category];

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: spec.category === 'pet',
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    bounds: Object.freeze({
      min: Object.freeze({
        x: round4(staticBounds.min.x),
        y: 0,
        z: round4(staticBounds.min.z),
      }),
      max: Object.freeze({
        x: round4(staticBounds.max.x),
        y: round4(staticBounds.max.y),
        z: round4(staticBounds.max.z),
      }),
    }),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: sharedMaterials,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: spec.category === 'vessel' ? 128 : 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const creatureMeta = buildCreatureMetaIfRequired(spec);
  const interactionSockets = freezeInteractionSockets(spec.interactionSockets || []);

  const entry = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'pets',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze(staticBounds),
    colliders: Object.freeze([collider]),
    interactionSockets,
    budget,
    iconRecipe,
    ...(creatureMeta ? { creatureMeta } : {}),
    createInstance() {
      return createPolymorphicEntryInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildMountCaravanVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

const MOUNT_CARAVAN_ENTRIES = Object.freeze(
  MOUNT_CARAVAN_SPECS.map((spec) => upgradeMountCompanionPart2Entry(upgradeMountCompanionPart1Entry(createMountCaravanEntryDescriptor(spec))))
);

const activePackRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_wow_mounts_caravans_companions',
  packVersion: '1.0.0',
  domain: 'pets',
  craftTier: 'v2_sculpted',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: MOUNT_CARAVAN_ENTRIES,

  async load(scope = null) {
    const instances = MOUNT_CARAVAN_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: 'pack_c6_wow_mounts_caravans_companions',
      entries: MOUNT_CARAVAN_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const sh = scopeHandle;
        scopeHandle = null;
        if (sh && !sh.disposed && typeof sh.dispose === 'function') {
          sh.dispose();
        }
        const cb = cancelCallback;
        cancelCallback = null;
        if (typeof cb === 'function') {
          cb();
        }
        instances.length = 0;
      },
    };

    activePackRecords.add(record);
    if (scope && !scope.disposed) {
      if (typeof scope.track === 'function') {
        scopeHandle = scope.track(record, {
          id: 'pack_c6_wow_mounts_caravans_companions_loaded',
          kind: 'other',
          category: 'pack_record',
        });
      } else if (typeof scope.onDispose === 'function') {
        cancelCallback = scope.onDispose(() => {
          cancelCallback = null;
          record.dispose();
        });
      }
    }

    return Object.freeze(record);
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of MOUNT_CARAVAN_ENTRIES) {
      const instance = entry.createInstance();
      if (entry.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
        registry.registerNaturalFaunaArchetype(instance);
      } else if (entry.baseClass === 'TameablePetArchetypeBase') {
        registry.registerTameablePetArchetype(instance);
      } else if (entry.baseClass === 'ArticulatedCreatureSculptBase') {
        registry.registerCreatureSculpt(instance);
      } else if (entry.baseClass === 'SeafaringVesselArchetypeBase') {
        registry.registerSeafaringVesselArchetype(instance);
      } else {
        throw new Error(`Unexpected baseClass "${entry.baseClass}"`);
      }
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(activePackRecords)) {
      rec.dispose();
    }
    activePackRecords.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c6_mnt_ash_feather_wood_owl: Object.freeze({ mod: _p2Mod0, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1155, y: 0.0, z: -0.253 }), max: Object.freeze({ x: 0.1155, y: 0.484, z: 0.253 }) }) }),
  c6_mnt_dapple_saddle_horse: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.27, y: 0.0, z: -1.3 }), max: Object.freeze({ x: 0.27, y: 1.88, z: 1.3 }) }) }),
  c6_mnt_magma_saddle_drake: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.9125, y: 0.0, z: -1.725 }), max: Object.freeze({ x: 1.9125, y: 1.675, z: 1.725 }) }) }),
  c6_mnt_short_leg_hound: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.375 }), max: Object.freeze({ x: 0.165, y: 0.38, z: 0.375 }) }) }),
  c6_mnt_stormfeather_hippogriff: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -1.595, y: 0.0, z: -1.056 }), max: Object.freeze({ x: 1.595, y: 1.782, z: 1.056 }) }) }),
  c6_mnt_strider_featherbeast: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.31, y: 0.0, z: -0.91 }), max: Object.freeze({ x: 0.31, y: 1.92, z: 0.91 }) }) }),
  c6_mnt_amber_ooze_companion: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.0115, bounds: Object.freeze({ min: Object.freeze({ x: -0.25875, y: 0.0, z: -0.2357 }), max: Object.freeze({ x: 0.25875, y: 0.5405, z: 0.2357 }) }), interactionSockets: [{"socketId": "familiar_core_touch", "socketType": "pet_interact", "localPosition": {"x": 0, "y": 0.38, "z": 0.2}}] }),
  c6_mnt_antlered_stag_mount: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.013, bounds: Object.freeze({ min: Object.freeze({ x: -0.3315, y: 0.0, z: -0.7605 }), max: Object.freeze({ x: 0.3315, y: 2.067, z: 0.7605 }) }) }),
  c6_mnt_barded_warhorse: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.021, bounds: Object.freeze({ min: Object.freeze({ x: -0.3045, y: 0.0, z: -0.9765 }), max: Object.freeze({ x: 0.3045, y: 1.911, z: 0.9765 }) }) }),
  c6_mnt_crystal_shell_crab: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.012, bounds: Object.freeze({ min: Object.freeze({ x: -0.378, y: 0.0, z: -0.3 }), max: Object.freeze({ x: 0.378, y: 0.42, z: 0.3 }) }) }),
  c6_mnt_highland_pack_yak: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.021, bounds: Object.freeze({ min: Object.freeze({ x: -0.5775, y: 0.0, z: -1.029 }), max: Object.freeze({ x: 0.5775, y: 1.596, z: 1.029 }) }), interactionSockets: [{"socketId": "saddle_rider_primary", "socketType": "mount_saddle", "localPosition": {"x": 0, "y": 0.7207, "z": -0.096}}, {"socketId": "flank_pack_pannier", "socketType": "cargo_pannier", "localPosition": {"x": 0.38, "y": 1.02, "z": -0.1}}] }),
  c6_mnt_ironhorn_battle_ram: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.43, y: 0.0, z: -1.05 }), max: Object.freeze({ x: 0.43, y: 1.48, z: 1.05 }) }) }),
  c6_mnt_nightshade_panther: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.019, bounds: Object.freeze({ min: Object.freeze({ x: -0.2185, y: 0.0, z: -1.102 }), max: Object.freeze({ x: 0.2185, y: 1.102, z: 1.102 }) }) }),
  c6_mnt_northland_frost_wolf: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.161, y: 0.0, z: -0.735 }), max: Object.freeze({ x: 0.161, y: 0.868, z: 0.735 }) }) }),
  c6_mnt_russet_bush_fox: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.1045, y: 0.0, z: -0.451 }), max: Object.freeze({ x: 0.1045, y: 0.528, z: 0.451 }) }), interactionSockets: [{"socketId": "companion_head_pat", "socketType": "pet_interact", "localPosition": {"x": 0, "y": 0.48, "z": 0.28}}] }),
  c6_mnt_sand_runner_lizard: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.29, y: 0.0, z: -1.43 }), max: Object.freeze({ x: 0.29, y: 1.04, z: 1.43 }) }) }),
  c6_mnt_snowfield_white_ermine: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.0675, y: 0.0, z: -0.4125 }), max: Object.freeze({ x: 0.0675, y: 0.255, z: 0.4125 }) }) }),
  c6_mnt_tabby_hearth_cat: Object.freeze({ mod: _p3Mod11, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.0855, y: 0.0, z: -0.3105 }), max: Object.freeze({ x: 0.0855, y: 0.45, z: 0.3105 }) }) }),
  c6_mnt_twin_hump_pack_camel: Object.freeze({ mod: _p3Mod12, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.495, y: 0.0, z: -1.078 }), max: Object.freeze({ x: 0.495, y: 1.848, z: 1.078 }) }), interactionSockets: [{"socketId": "saddle_rider_primary", "socketType": "mount_saddle", "localPosition": {"x": 0, "y": 0.858, "z": 0}}, {"socketId": "flank_pack_pannier", "socketType": "cargo_pannier", "localPosition": {"x": 0.36, "y": 1.05, "z": 0}}] }),
  c6_mnt_verdant_gel_familiar: Object.freeze({ mod: _p3Mod13, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.242, y: 0.0, z: -0.22 }), max: Object.freeze({ x: 0.242, y: 0.528, z: 0.22 }) }) }),
  c6_mnt_aether_sky_skiff: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([76, 96, 288]), bounds: Object.freeze({ min: Object.freeze({ x: -2.375, y: 0, z: -9 }), max: Object.freeze({ x: 2.375, y: 6, z: 9 }) }) }),
});
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES));

export default pack;
