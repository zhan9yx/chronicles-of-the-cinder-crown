/**
 * @file src/content/packs/fauna/highland_and_woodland_exotic_wildlife/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated open-world
 * highland, meadow, canyon, and wetland wildlife species
 * (`pack_highland_and_woodland_exotic_wildlife`, vs = 0.020m..0.025m):
 *   - `crt_wld_alpine_golden_lammergeier` (`alpine_frost_ridge`, `marches_ironthorn`)
 *   - `crt_wld_meadow_spotted_fallow_buck` (`wildflower_meadow`, `kingdom_morningstar`)
 *   - `crt_wld_canyon_armored_armadillo_roller` (`terracotta_canyon`, `commonwealth_copperanvil`)
 *   - `crt_wld_mire_crested_heron_stalker` (`mistfen_willow_mire`, `rivervale_confederacy`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as lammergeierEntry,
  WILDLIFE_LINK as lammergeierLink,
  VARIANT_MATRIX as lammergeierVariants,
} from './crt_wld_alpine_golden_lammergeier.js';
import {
  ASSET_ENTRY as fallowBuckEntry,
  WILDLIFE_LINK as fallowBuckLink,
  VARIANT_MATRIX as fallowBuckVariants,
} from './crt_wld_meadow_spotted_fallow_buck.js';
import {
  ASSET_ENTRY as armadilloEntry,
  WILDLIFE_LINK as armadilloLink,
  VARIANT_MATRIX as armadilloVariants,
} from './crt_wld_canyon_armored_armadillo_roller.js';
import {
  ASSET_ENTRY as heronEntry,
  WILDLIFE_LINK as heronLink,
  VARIANT_MATRIX as heronVariants,
} from './crt_wld_mire_crested_heron_stalker.js';
import { NINE_CANONICAL_POLITY_IDS } from './exoticWildlifeRigKit.js';

export const PACK_ID = 'pack_highland_and_woodland_exotic_wildlife';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  lammergeierEntry,
  fallowBuckEntry,
  armadilloEntry,
  heronEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_wld_alpine_golden_lammergeier: lammergeierVariants,
  crt_wld_meadow_spotted_fallow_buck: fallowBuckVariants,
  crt_wld_canyon_armored_armadillo_roller: armadilloVariants,
  crt_wld_mire_crested_heron_stalker: heronVariants,
});

export const EXOTIC_WILDLIFE_LINKS = Object.freeze({
  crt_wld_alpine_golden_lammergeier: lammergeierLink,
  crt_wld_meadow_spotted_fallow_buck: fallowBuckLink,
  crt_wld_canyon_armored_armadillo_roller: armadilloLink,
  crt_wld_mire_crested_heron_stalker: heronLink,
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
  exoticWildlifeLinks: EXOTIC_WILDLIFE_LINKS,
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
