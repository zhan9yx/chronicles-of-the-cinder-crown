/**
 * @file src/content/packs/fauna/alpine_and_glacier_beasts/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated alpine snowpeak
 * and glacier beasts (`pack_alpine_and_glacier_beasts`, vs = 0.03m..0.035m):
 *   - `crt_alpine_frost_mammoth_bull` (`alpine_snowpeak`, `marches_ironthorn`)
 *   - `crt_glacier_sabretooth_snow_stalker` (`alpine_snowpeak`)
 *   - `crt_snowpeak_crystalline_frost_owl` (`alpine_snowpeak`)
 *   - `crt_frostgate_armored_snow_bear` (`alpine_snowpeak`, `marches_ironthorn`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as mammothEntry,
  VARIANT_MATRIX as mammothVariants,
} from './crt_alpine_frost_mammoth_bull.js';
import {
  ASSET_ENTRY as sabretoothEntry,
  VARIANT_MATRIX as sabretoothVariants,
} from './crt_glacier_sabretooth_snow_stalker.js';
import {
  ASSET_ENTRY as frostOwlEntry,
  VARIANT_MATRIX as frostOwlVariants,
} from './crt_snowpeak_crystalline_frost_owl.js';
import {
  ASSET_ENTRY as snowBearEntry,
  VARIANT_MATRIX as snowBearVariants,
} from './crt_frostgate_armored_snow_bear.js';
import { NINE_CANONICAL_POLITY_IDS } from './alpineBeastsRigKit.js';

export const PACK_ID = 'pack_alpine_and_glacier_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  mammothEntry,
  sabretoothEntry,
  frostOwlEntry,
  snowBearEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_alpine_frost_mammoth_bull: mammothVariants,
  crt_glacier_sabretooth_snow_stalker: sabretoothVariants,
  crt_snowpeak_crystalline_frost_owl: frostOwlVariants,
  crt_frostgate_armored_snow_bear: snowBearVariants,
});

export const ALPINE_BEAST_BIOME_LINKS = Object.freeze({
  alpine_snowpeak: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_frost_mammoth_bull',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'marches_ironthorn', 'glacier_tundra']),
      tier: 4,
      role: 'alpine_megafauna_bull',
      encounterGroup: 'alpine_glacier_beasts',
      weight: 1.1,
    }),
    Object.freeze({
      assetId: 'crt_glacier_sabretooth_snow_stalker',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'glacier_crevasse']),
      tier: 3,
      role: 'glacier_apex_stalker',
      encounterGroup: 'alpine_glacier_beasts',
      weight: 1.25,
    }),
    Object.freeze({
      assetId: 'crt_snowpeak_crystalline_frost_owl',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'highland_ridge']),
      tier: 3,
      role: 'snowpeak_frost_guardian',
      encounterGroup: 'alpine_glacier_beasts',
      weight: 1.2,
    }),
    Object.freeze({
      assetId: 'crt_frostgate_armored_snow_bear',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'marches_ironthorn', 'frostgate_pass']),
      tier: 4,
      role: 'ironthorn_war_bear',
      encounterGroup: 'alpine_glacier_beasts',
      weight: 1.05,
    }),
  ]),
  marches_ironthorn: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_frost_mammoth_bull',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'marches_ironthorn', 'glacier_tundra']),
      tier: 4,
      role: 'alpine_megafauna_bull',
      encounterGroup: 'alpine_glacier_beasts',
      weight: 0.95,
    }),
    Object.freeze({
      assetId: 'crt_frostgate_armored_snow_bear',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'marches_ironthorn', 'frostgate_pass']),
      tier: 4,
      role: 'ironthorn_war_bear',
      encounterGroup: 'alpine_glacier_beasts',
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
  alpineBeastBiomeLinks: ALPINE_BEAST_BIOME_LINKS,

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
