/**
 * @file src/content/packs/fauna/deep_ocean_and_river_leviathans/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated coastal,
 * ocean, and river fantasy monster leviathans
 * (`pack_deep_ocean_and_river_leviathans`, vs = 0.032m..0.034m):
 *   - `crt_coastal_abyssal_kraken_spawn` (`coastal_saltmarsh_harbor`)
 *   - `crt_river_mossback_snapper_behemoth` (`mistfen_willow_mire`)
 *   - `crt_coastal_coral_crest_sea_serpent` (`coastal_saltmarsh_harbor`)
 *   - `crt_coastal_barnacle_hullcrusher_troll` (`coastal_saltmarsh_harbor`, `black_sail_brotherhood`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as krakenEntry,
  VARIANT_MATRIX as krakenVariants,
} from './crt_coastal_abyssal_kraken_spawn.js';
import {
  ASSET_ENTRY as snapperEntry,
  VARIANT_MATRIX as snapperVariants,
} from './crt_river_mossback_snapper_behemoth.js';
import {
  ASSET_ENTRY as serpentEntry,
  VARIANT_MATRIX as serpentVariants,
} from './crt_coastal_coral_crest_sea_serpent.js';
import {
  ASSET_ENTRY as trollEntry,
  VARIANT_MATRIX as trollVariants,
} from './crt_coastal_barnacle_hullcrusher_troll.js';
import {
  BLACK_SAIL_POLITY_ID,
  NINE_CANONICAL_POLITY_IDS,
  PACK_POLITY_IDS,
} from './leviathanRigKit.js';

export const PACK_ID = 'pack_deep_ocean_and_river_leviathans';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { BLACK_SAIL_POLITY_ID, NINE_CANONICAL_POLITY_IDS, PACK_POLITY_IDS };

export const ENTRIES = Object.freeze([
  krakenEntry,
  snapperEntry,
  serpentEntry,
  trollEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_coastal_abyssal_kraken_spawn: krakenVariants,
  crt_river_mossback_snapper_behemoth: snapperVariants,
  crt_coastal_coral_crest_sea_serpent: serpentVariants,
  crt_coastal_barnacle_hullcrusher_troll: trollVariants,
});

export const AQUATIC_LEVIATHAN_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crt_coastal_abyssal_kraken_spawn',
      polityId: 'kingdom_greyharbor_south',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
      tier: 4,
      role: 'coastal_reef_kraken_spawn',
      encounterGroup: 'deep_ocean_and_river_leviathans',
      weight: 0.9,
    }),
    Object.freeze({
      assetId: 'crt_coastal_coral_crest_sea_serpent',
      polityId: 'kingdom_greyharbor_south',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
      tier: 4,
      role: 'coastal_tidal_sea_serpent',
      encounterGroup: 'deep_ocean_and_river_leviathans',
      weight: 0.85,
    }),
    Object.freeze({
      assetId: 'crt_coastal_barnacle_hullcrusher_troll',
      polityId: BLACK_SAIL_POLITY_ID,
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'pirate_cove_camp']),
      tier: 4,
      role: 'shoreline_hullcrusher_troll',
      encounterGroup: 'deep_ocean_and_river_leviathans',
      weight: 1.0,
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_river_mossback_snapper_behemoth',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 4,
      role: 'river_mossback_snapper_behemoth',
      encounterGroup: 'deep_ocean_and_river_leviathans',
      weight: 0.95,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  aquaticLeviathanLinks: AQUATIC_LEVIATHAN_LINKS,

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
