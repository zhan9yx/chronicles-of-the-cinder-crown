/**
 * @file src/content/packs/fauna/deep_forest_and_fey_creatures/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated deep-forest,
 * meadow fey, and highland fantasy creatures
 * (`pack_deep_forest_and_fey_creatures`, vs = 0.03m):
 *   - `crt_silverwoods_crystal_antler_elder_stag` (`whispering_forest` / `concord_emerald_bough`)
 *   - `crt_forest_mossback_timber_owlbear` (`ancient_dense_pinewood`)
 *   - `crt_meadow_bloom_dryad_sprite_guardian` (`wildflower_meadow` / `concord_emerald_bough`)
 *   - `crt_highland_stormfeather_roc_hatchling` (`highland_windswept_larch`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as elderStagEntry,
  VARIANT_MATRIX as elderStagVariants,
} from './crt_silverwoods_crystal_antler_elder_stag.js';
import {
  ASSET_ENTRY as owlbearEntry,
  VARIANT_MATRIX as owlbearVariants,
} from './crt_forest_mossback_timber_owlbear.js';
import {
  ASSET_ENTRY as dryadEntry,
  VARIANT_MATRIX as dryadVariants,
} from './crt_meadow_bloom_dryad_sprite_guardian.js';
import {
  ASSET_ENTRY as rocEntry,
  VARIANT_MATRIX as rocVariants,
} from './crt_highland_stormfeather_roc_hatchling.js';
import { NINE_CANONICAL_POLITY_IDS } from './feyForestRigKit.js';

export const PACK_ID = 'pack_deep_forest_and_fey_creatures';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  elderStagEntry,
  owlbearEntry,
  dryadEntry,
  rocEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_silverwoods_crystal_antler_elder_stag: elderStagVariants,
  crt_forest_mossback_timber_owlbear: owlbearVariants,
  crt_meadow_bloom_dryad_sprite_guardian: dryadVariants,
  crt_highland_stormfeather_roc_hatchling: rocVariants,
});

export const FEY_FOREST_BIOME_LINKS = Object.freeze({
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_silverwoods_crystal_antler_elder_stag',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'concord_emerald_bough', 'silverwoods']),
      tier: 3,
      role: 'elder_forest_spirit_stag',
      encounterGroup: 'deep_forest_fey',
      weight: 1.2,
    }),
  ]),
  ancient_dense_pinewood: Object.freeze([
    Object.freeze({
      assetId: 'crt_forest_mossback_timber_owlbear',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['ancient_dense_pinewood', 'whispering_forest']),
      tier: 3,
      role: 'woodland_apex_owlbear',
      encounterGroup: 'deep_forest_fey',
      weight: 1.15,
    }),
  ]),
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_meadow_bloom_dryad_sprite_guardian',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['wildflower_meadow', 'concord_emerald_bough', 'whispering_forest']),
      tier: 2,
      role: 'meadow_dryad_guardian',
      encounterGroup: 'deep_forest_fey',
      weight: 1.3,
    }),
  ]),
  highland_windswept_larch: Object.freeze([
    Object.freeze({
      assetId: 'crt_highland_stormfeather_roc_hatchling',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['highland_windswept_larch', 'alpine_snowpeak', 'highland_ridge']),
      tier: 3,
      role: 'highland_storm_falcon',
      encounterGroup: 'deep_forest_fey',
      weight: 1.15,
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
  feyForestBiomeLinks: FEY_FOREST_BIOME_LINKS,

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
