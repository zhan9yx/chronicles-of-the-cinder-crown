/**
 * @file src/content/packs/cultures/concord_emerald_bough/index.js
 * Track C Carbon Subagent C3-03 / Session 2 Voxel V3 Wave 13 Carbon-10 Full-Pack 12/12 Mastercraft:
 * `pack_c3_culture_concord_emerald_bough` (12 assets across 5 V3 categories).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { EMERALD_BOUGH_ASSET_SPECS } from './emeraldBoughAssets.js';
import { buildEmeraldBoughVisual } from './emeraldBoughVoxelMesher.js';
import { upgradeEmeraldBoughEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_silver_crest_songbird.js';
import * as _p2Mod1 from './at4_p2_c3_eb_furn_vine_inlaid_silk_display_rack.js';
import * as _p3Mod0 from './p3w_inst_elderwood_pan_flute.js';
import * as _p3Mod1 from './p3w_wep_moonbeam_twin_leafblade.js';

const BASE_CLASS_CTORS = Object.freeze({
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
});

const REGISTRY_METHODS_BY_BASE_CLASS = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  NaturalFaunaSizeTierArchetypeBase: 'registerNaturalFaunaArchetype',
});

function instantiatePolymorphicEntry(spec) {
  const Ctor = BASE_CLASS_CTORS[spec.baseClass];
  if (!Ctor) {
    throw new Error(`Unsupported baseClass "${spec.baseClass}" on ${spec.id}`);
  }
  if (spec.category === 'fauna') {
    const plainRes = validatePlainNaturalFaunaName(spec.name);
    if (!plainRes.valid) {
      throw new Error(`Non-plain fauna name "${spec.name}" on ${spec.id}: ${plainRes.reason}`);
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

function createCultureEntryDescriptor(spec) {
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
      return buildEmeraldBoughVisual(spec, ctx);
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

const ENTRIES = Object.freeze(
  EMERALD_BOUGH_ASSET_SPECS.map((spec) => upgradeEmeraldBoughEntry(createCultureEntryDescriptor(spec)))
);

const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'NaturalFaunaSizeTierArchetypeBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c3_culture_concord_emerald_bough',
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
      packId: 'pack_c3_culture_concord_emerald_bough',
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
  c3_eb_fauna_silver_crest_songbird: Object.freeze({ mod: _p2Mod0, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.3892, y: 0.0, z: -0.392 }), max: Object.freeze({ x: 0.3892, y: 0.504, z: 0.392 }) }) }),
  c3_eb_furn_vine_inlaid_silk_display_rack: Object.freeze({ mod: _p2Mod1, vs: 0.018, span: Object.freeze([88, 108, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.675, y: 0.0, z: -0.342 }), max: Object.freeze({ x: 0.675, y: 1.944, z: 0.342 }) }) }),
  c3_eb_inst_elderwood_pan_flute: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([64, 64, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0.0, z: -0.0225 }), max: Object.freeze({ x: 0.125, y: 0.295, z: 0.0225 }) }) }),
  c3_eb_wep_moonbeam_twin_leafblade: Object.freeze({ mod: _p3Mod1, vs: 0.007, span: Object.freeze([94, 18, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.252, y: 0.0, z: -0.1085 }), max: Object.freeze({ x: 0.252, y: 0.056, z: 0.1085 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
