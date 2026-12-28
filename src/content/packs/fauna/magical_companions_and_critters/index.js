/**
 * @file src/content/packs/fauna/magical_companions_and_critters/index.js
 * Pure zero-Three.js lazy aggregation pack for four charming articulated
 * magical familiar and tameable companion pets (`pack_magical_companions_and_critters`,
 * vs = 0.018m..0.020m):
 *   - `pet_astral_starlight_gryphlet` (`wildflower_meadow`, `silver_spire_academy`)
 *   - `pet_cinder_embertail_fox_kit` (`cinder_charred_thicket`)
 *   - `pet_emerald_dewleaf_forest_sprite_cub` (`whispering_forest`, `concord_emerald_bough`)
 *   - `pet_copperanvil_clockwork_brass_hound_pup` (`terracotta_canyon`, `commonwealth_copperanvil`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as gryphletEntry,
  COMPANION_LINK as gryphletLink,
  VARIANT_MATRIX as gryphletVariants,
} from './pet_astral_starlight_gryphlet.js';
import {
  ASSET_ENTRY as foxKitEntry,
  COMPANION_LINK as foxKitLink,
  VARIANT_MATRIX as foxKitVariants,
} from './pet_cinder_embertail_fox_kit.js';
import {
  ASSET_ENTRY as spriteCubEntry,
  COMPANION_LINK as spriteCubLink,
  VARIANT_MATRIX as spriteCubVariants,
} from './pet_emerald_dewleaf_forest_sprite_cub.js';
import {
  ASSET_ENTRY as brassHoundEntry,
  COMPANION_LINK as brassHoundLink,
  VARIANT_MATRIX as brassHoundVariants,
} from './pet_copperanvil_clockwork_brass_hound_pup.js';
import { NINE_CANONICAL_POLITY_IDS } from './magicalCompanionsRigKit.js';

export const PACK_ID = 'pack_magical_companions_and_critters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'pets';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  gryphletEntry,
  foxKitEntry,
  spriteCubEntry,
  brassHoundEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  pet_astral_starlight_gryphlet: gryphletVariants,
  pet_cinder_embertail_fox_kit: foxKitVariants,
  pet_emerald_dewleaf_forest_sprite_cub: spriteCubVariants,
  pet_copperanvil_clockwork_brass_hound_pup: brassHoundVariants,
});

export const COMPANION_PET_LINKS = Object.freeze({
  pet_astral_starlight_gryphlet: gryphletLink,
  pet_cinder_embertail_fox_kit: foxKitLink,
  pet_emerald_dewleaf_forest_sprite_cub: spriteCubLink,
  pet_copperanvil_clockwork_brass_hound_pup: brassHoundLink,
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  companionPetLinks: COMPANION_PET_LINKS,
  lazyLoadable: true,
  entries: ENTRIES,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) inst?.dispose?.();
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry must be an object');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      const inst = entry.polymorphicInstance;
      if (typeof registry.registerCreatureSculpt === 'function') {
        registry.registerCreatureSculpt(inst);
        count += 1;
      }
    }
    return count;
  },

  dispose() {},
});

export function validatePack() {
  return validateAssetPackDescriptor(pack);
}

export default pack;
