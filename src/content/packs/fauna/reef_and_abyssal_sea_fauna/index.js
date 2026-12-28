/**
 * @file src/content/packs/fauna/reef_and_abyssal_sea_fauna/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated coastal reef,
 * estuarine, and subterranean darkriver aquatic fauna
 * (`pack_reef_and_abyssal_sea_fauna`, vs = 0.028m..0.032m):
 *   - `crt_sea_azure_mantaray_glider` (`coastal_saltmarsh_harbor`)
 *   - `crt_sea_reef_plated_crocodilian` (`mistfen_willow_mire`)
 *   - `crt_sea_abyssal_lantern_drake` (`deepwell_salt_karst_darkriver`)
 *   - `crt_sea_tidal_spiral_nautilus` (`coastal_saltmarsh_harbor`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as mantarayEntry,
  VARIANT_MATRIX as mantarayVariants,
} from './crt_sea_azure_mantaray_glider.js';
import {
  ASSET_ENTRY as crocodilianEntry,
  VARIANT_MATRIX as crocodilianVariants,
} from './crt_sea_reef_plated_crocodilian.js';
import {
  ASSET_ENTRY as lanternDrakeEntry,
  VARIANT_MATRIX as lanternDrakeVariants,
} from './crt_sea_abyssal_lantern_drake.js';
import {
  ASSET_ENTRY as nautilusEntry,
  VARIANT_MATRIX as nautilusVariants,
} from './crt_sea_tidal_spiral_nautilus.js';
import { NINE_CANONICAL_POLITY_IDS } from './seaFaunaRigKit.js';

export const PACK_ID = 'pack_reef_and_abyssal_sea_fauna';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  mantarayEntry,
  crocodilianEntry,
  lanternDrakeEntry,
  nautilusEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_sea_azure_mantaray_glider: mantarayVariants,
  crt_sea_reef_plated_crocodilian: crocodilianVariants,
  crt_sea_abyssal_lantern_drake: lanternDrakeVariants,
  crt_sea_tidal_spiral_nautilus: nautilusVariants,
});

export const REEF_AND_ABYSSAL_SEA_FAUNA_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crt_sea_azure_mantaray_glider',
      polityId: 'kingdom_greyharbor_south',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
      tier: 3,
      role: 'coastal_tidal_mantaray_glider',
      encounterGroup: 'reef_and_abyssal_sea_fauna',
      weight: 0.9,
    }),
    Object.freeze({
      assetId: 'crt_sea_tidal_spiral_nautilus',
      polityId: 'kingdom_greyharbor_south',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
      tier: 2,
      role: 'coastal_reef_nautilus_crawler',
      encounterGroup: 'reef_and_abyssal_sea_fauna',
      weight: 1.0,
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_sea_reef_plated_crocodilian',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'coastal_saltmarsh_harbor']),
      tier: 3,
      role: 'estuarine_armored_crocodilian',
      encounterGroup: 'reef_and_abyssal_sea_fauna',
      weight: 0.95,
    }),
  ]),
  deepwell_salt_karst_darkriver: Object.freeze([
    Object.freeze({
      assetId: 'crt_sea_abyssal_lantern_drake',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['deepwell_salt_karst_darkriver', 'underdark_mycelium_cavern']),
      tier: 3,
      role: 'darkriver_bioluminescent_angler_drake',
      encounterGroup: 'reef_and_abyssal_sea_fauna',
      weight: 0.9,
    }),
  ]),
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
  lazyLoadable: true,
  entries: ENTRIES,
  reefAndAbyssalSeaFaunaLinks: REEF_AND_ABYSSAL_SEA_FAUNA_LINKS,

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
