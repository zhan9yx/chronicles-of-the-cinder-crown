/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/index.js
 * Track C Carbon Subagent C4-03 (`cultures/emerald_bough_starlight_sanctum` —
 * 翠环精灵林间古盟星露织造圣所与树冠弓术苑专包) isolated cultural asset pack:
 * `pack_c4_culture_emerald_bough_starlight_sanctum` (12 assets across 7 base classes).
 */

import { MASTER, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wisteria } from './wisteria.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  TameablePetArchetypeBase,
  validatePlainNaturalFaunaName,
  VolumetricWeatherCurtainProfileBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { STARLIGHT_SANCTUM_ASSET_SPECS } from './starlightSanctumAssets.js';
import { buildStarlightSanctumVisual } from './starlightSanctumMesher.js';
import { upgradeStarlightSanctumEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_emerald_glade_fawn.js';
import * as _p3Mod0 from './p3w_inst_moonwillow_curved_lyre_harp.js';
import * as _p3Mod1 from './p3w_wep_yew_heart_recurve_longbow.js';
import * as _p45Mod0 from './p5d_elderflower_nectar_crystal_ewerset.js';
import * as _p45Mod1 from './p5d_wild_fern_truffle_leaf_rolls.js';

import * as _w7bS2Mod0 from './standalone/w7_weather_c4_eb_weather_moonblossom_pollen_drift.js';
import * as _w8aMod0 from './standalone/w8_atomic_c4_eb_furn_moss_canopy_cradle_daybed.js';
const BASE_CLASS_CTORS = Object.freeze({
  ArchitecturalMassingAndDecayBase,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  TameablePetArchetypeBase,
  VolumetricWeatherCurtainProfileBase,
});

const REGISTRY_METHODS_BY_BASE_CLASS = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  LeasablePremisesArchetypeBase: 'registerLeasablePremisesArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  TameablePetArchetypeBase: 'registerTameablePetArchetype',
  VolumetricWeatherCurtainProfileBase: 'registerVolumetricWeatherProfile',
});

function instantiatePolymorphicEntry(spec) {
  const Ctor = BASE_CLASS_CTORS[spec.baseClass];
  if (!Ctor) {
    throw new Error(`Unsupported baseClass "${spec.baseClass}" on ${spec.id}`);
  }
  if (spec.category === 'pet' || spec.category === 'fauna') {
    const plainRes = validatePlainNaturalFaunaName(spec.name);
    if (!plainRes.valid) {
      throw new Error(`Non-plain species name "${spec.name}" on ${spec.id}: ${plainRes.reason}`);
    }
  }
  return new Ctor({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: spec.iconRecipe.recipeId,
    tags: [...spec.tags],
    polityId: 'concord_emerald_bough',
    ...(spec.instanceConfig || {}),
  });
}

function createSanctumEntryDescriptor(spec) {
  const descriptor = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'cultures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders: Object.freeze([...spec.colliders]),
    budget: spec.budget,
    iconRecipe: spec.iconRecipe,

    createInstance() {
      return instantiatePolymorphicEntry(spec);
    },

    buildVisual(ctx = {}) {
      return buildStarlightSanctumVisual(spec, ctx);
    },
  };

  if (spec.allowSubmergedBelowZero === true) {
    descriptor.allowSubmergedBelowZero = true;
  }
  if (spec.interactionSockets) {
    descriptor.interactionSockets = Object.freeze([...spec.interactionSockets]);
  }
  if (spec.buildingMeta) {
    descriptor.buildingMeta = spec.buildingMeta;
  }
  if (spec.furnishingMeta) {
    descriptor.furnishingMeta = spec.furnishingMeta;
  }
  if (spec.garmentMeta) {
    descriptor.garmentMeta = spec.garmentMeta;
  }
  if (spec.attachmentProfile) {
    descriptor.attachmentProfile = spec.attachmentProfile;
  }
  if (spec.creatureMeta) {
    descriptor.creatureMeta = spec.creatureMeta;
  }

  return Object.freeze(descriptor);
}

const ENTRIES = Object.freeze(STARLIGHT_SANCTUM_ASSET_SPECS.map(createSanctumEntryDescriptor).map(masterEntry));

const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'TameablePetArchetypeBase',
  'VolumetricWeatherCurtainProfileBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c4_culture_emerald_bough_starlight_sanctum',
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: 'cultures',
  polityIds: Object.freeze(['concord_emerald_bough']),
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: 'pack_c4_culture_emerald_bough_starlight_sanctum',
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      const method = REGISTRY_METHODS_BY_BASE_CLASS[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(`WorldContentRegistry missing method "${method}" for ${entry.baseClass}`);
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_eb_pet_emerald_glade_fawn: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.16675, y: 0.0, z: -0.4427 }), max: Object.freeze({ x: 0.16675, y: 0.69, z: 0.4427 }) }) }),
  c4_eb_inst_moonwillow_curved_lyre_harp: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([76, 98, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1825, y: 0.0, z: -0.0325 }), max: Object.freeze({ x: 0.1825, y: 0.475, z: 0.0325 }) }) }),
  c4_eb_wep_yew_heart_recurve_longbow: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([64, 204, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.088, y: 0.0, z: -0.028 }), max: Object.freeze({ x: 0.088, y: 1.568, z: 0.028 }) }) }),
  c4_eb_dish_elderflower_nectar_crystal_ewerset: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([58, 52, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.147, y: 0.264, z: 0.117 }) }) }),
  c4_eb_dish_wild_fern_truffle_leaf_rolls: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([62, 26, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.084 }), max: Object.freeze({ x: 0.156, y: 0.072, z: 0.084 }) }) }),
  c4_eb_weather_moonblossom_pollen_drift: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([65, 35, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -1.625, y: 0, z: -1.625 }), max: Object.freeze({ x: 1.625, y: 1.75, z: 1.625 }) }) }),
  c4_eb_furn_moss_canopy_cradle_daybed: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([112, 118, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -1.12, y: 0, z: -0.74 }), max: Object.freeze({ x: 1.12, y: 2.36, z: 0.74 }) }), interactionSockets: _w8aMod0.interactionSockets }),
});
import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';
import * as _w9cMod0 from '../../wardrobe/wave9c_v2/c4_eb_garment_starweave_ranger_tunic.js';
import * as _w9cMod1 from '../../wardrobe/wave9c_v2/c4_eb_garment_mossstep_soft_calf_boots.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c4_eb_garment_starweave_ranger_tunic: _w9cMod0,
  c4_eb_garment_mossstep_soft_calf_boots: _w9cMod1,
});
export const pack = applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES);

export default pack;

function makeDaybedSocket(baseSocket, approachZ, contactZ) {
  const mkTf = (baseTf, zPos) =>
    Object.freeze({
      ...baseTf,
      position: Object.freeze({ x: 0, y: 0, z: zPos }),
    });
  return Object.freeze({
    ...baseSocket,
    approachLocal: mkTf(baseSocket.approachLocal, approachZ),
    contactLocal: mkTf(baseSocket.contactLocal, contactZ),
    exitLocal: mkTf(baseSocket.exitLocal, +(approachZ + 0.25).toFixed(4)),
  });
}

function masterEntry(entry) {
  if (entry.id === 'c4_eb_furn_moss_canopy_cradle_daybed') {
    const upgraded = upgrade(entry, wisteria, 0.018, [100, 132, 132]);
    // d = 2.376m -> halfD = 1.188m; approachZ = 1.56m >= halfD + 0.30m (1.488m), seatY = 27 * 0.018 = 0.486m
    const sockets = Object.freeze(
      (entry.furnishingMeta?.interactionSockets || entry.interactionSockets || []).map((s) =>
        makeDaybedSocket(s, 1.56, 1.22)
      )
    );
    return Object.freeze({
      ...upgraded,
      interactionSockets: sockets,
      furnishingMeta: Object.freeze({
        ...upgraded.furnishingMeta,
        seatY: 0.486,
        seatHeightMeters: 0.486,
        interactionSockets: sockets,
      }),
    });
  }
  return upgradeStarlightSanctumEntry(entry);
}
