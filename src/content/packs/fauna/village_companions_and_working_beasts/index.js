/**
 * @file src/content/packs/fauna/village_companions_and_working_beasts/index.js
 * Pure zero-Three.js lazy aggregation pack for four charming articulated
 * everyday village and player-homestead companion pets and working animals
 * (`pack_village_companions_and_working_beasts`, vs = 0.017m..0.020m):
 *   - `pet_highland_shepherd_collie_hound` (`wildflower_meadow`, `kingdom_morningstar`)
 *   - `pet_tavern_ginger_hearth_cat` (`wildflower_meadow`, `kingdom_morningstar`)
 *   - `pet_post_messenger_barn_owl` (`whispering_forest`, `silver_spire_academy`)
 *   - `pet_copperanvil_tunnel_badger_hound` (`terracotta_canyon`, `commonwealth_copperanvil`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as collieEntry,
  COMPANION_LINK as collieLink,
  VARIANT_MATRIX as collieVariants,
} from './pet_highland_shepherd_collie_hound.js';
import {
  ASSET_ENTRY as catEntry,
  COMPANION_LINK as catLink,
  VARIANT_MATRIX as catVariants,
} from './pet_tavern_ginger_hearth_cat.js';
import {
  ASSET_ENTRY as owlEntry,
  COMPANION_LINK as owlLink,
  VARIANT_MATRIX as owlVariants,
} from './pet_post_messenger_barn_owl.js';
import {
  ASSET_ENTRY as badgerEntry,
  COMPANION_LINK as badgerLink,
  VARIANT_MATRIX as badgerVariants,
} from './pet_copperanvil_tunnel_badger_hound.js';
import { NINE_CANONICAL_POLITY_IDS } from './villageCompanionsRigKit.js';

export const PACK_ID = 'pack_village_companions_and_working_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'pets';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  collieEntry,
  catEntry,
  owlEntry,
  badgerEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  pet_highland_shepherd_collie_hound: collieVariants,
  pet_tavern_ginger_hearth_cat: catVariants,
  pet_post_messenger_barn_owl: owlVariants,
  pet_copperanvil_tunnel_badger_hound: badgerVariants,
});

export const COMPANION_PET_LINKS = Object.freeze({
  pet_highland_shepherd_collie_hound: collieLink,
  pet_tavern_ginger_hearth_cat: catLink,
  pet_post_messenger_barn_owl: owlLink,
  pet_copperanvil_tunnel_badger_hound: badgerLink,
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
