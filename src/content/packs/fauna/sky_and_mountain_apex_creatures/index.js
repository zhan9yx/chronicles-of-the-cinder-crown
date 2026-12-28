/**
 * @file src/content/packs/fauna/sky_and_mountain_apex_creatures/index.js
 * Pure zero-dependency lazy aggregation pack for four articulated winged
 * sky and mountain apex creatures (`pack_sky_and_mountain_apex_creatures`):
 *   - `crt_alpine_frostcrown_thunder_roc` (`alpine_snowpeak`, vs = 0.034m)
 *   - `crt_canyon_sunwing_phoenix_hawk` (`amber_canyon_badlands`, vs = 0.030m)
 *   - `crt_emerald_moonwing_lunar_moth` (`whispering_forest`, vs = 0.028m)
 *   - `crt_coastal_galewing_albatross_drake` (`coastal_saltmarsh_harbor`, vs = 0.032m)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as rocEntry,
  VARIANT_MATRIX as rocVariants,
} from './crt_alpine_frostcrown_thunder_roc.js';
import {
  ASSET_ENTRY as phoenixEntry,
  VARIANT_MATRIX as phoenixVariants,
} from './crt_canyon_sunwing_phoenix_hawk.js';
import {
  ASSET_ENTRY as mothEntry,
  VARIANT_MATRIX as mothVariants,
} from './crt_emerald_moonwing_lunar_moth.js';
import {
  ASSET_ENTRY as drakeEntry,
  VARIANT_MATRIX as drakeVariants,
} from './crt_coastal_galewing_albatross_drake.js';
import { NINE_CANONICAL_POLITY_IDS } from './skyApexRigKit.js';

export const PACK_ID = 'pack_sky_and_mountain_apex_creatures';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  rocEntry,
  phoenixEntry,
  mothEntry,
  drakeEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_alpine_frostcrown_thunder_roc: rocVariants,
  crt_canyon_sunwing_phoenix_hawk: phoenixVariants,
  crt_emerald_moonwing_lunar_moth: mothVariants,
  crt_coastal_galewing_albatross_drake: drakeVariants,
});

export const SKY_APEX_BIOME_LINKS = Object.freeze({
  alpine_snowpeak: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_frostcrown_thunder_roc',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['alpine_snowpeak', 'glacier_icefield']),
      tier: 5,
      role: 'alpine_aerial_apex_raptor',
      encounterGroup: 'sky_and_mountain_apex',
      weight: 0.85,
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_canyon_sunwing_phoenix_hawk',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 4,
      role: 'canyon_solar_apex_falcon',
      encounterGroup: 'sky_and_mountain_apex',
      weight: 0.95,
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_emerald_moonwing_lunar_moth',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'fey_grove']),
      tier: 4,
      role: 'forest_lunar_winged_guardian',
      encounterGroup: 'sky_and_mountain_apex',
      weight: 0.9,
    }),
  ]),
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crt_coastal_galewing_albatross_drake',
      polityId: 'kingdom_greyharbor_south',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_cliffs']),
      tier: 4,
      role: 'coastal_pelagic_sky_drake',
      encounterGroup: 'sky_and_mountain_apex',
      weight: 1.0,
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
  skyApexBiomeLinks: SKY_APEX_BIOME_LINKS,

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
