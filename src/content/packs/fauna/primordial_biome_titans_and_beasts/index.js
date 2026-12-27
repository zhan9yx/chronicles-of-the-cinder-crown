/**
 * @file src/content/packs/fauna/primordial_biome_titans_and_beasts/index.js
 * Pure zero-Three.js lazy aggregation pack for four iconic articulated
 * overworld roaming mini-boss and primordial biome apex beasts
 * (`pack_primordial_biome_titans_and_beasts`):
 *   - `crt_emerald_antler_forest_warden` (`whispering_forest`)
 *   - `crt_canyon_sunsteel_scarab_colossus` (`amber_canyon_badlands`)
 *   - `crt_coastal_pearlback_reef_behemoth` (`coastal_saltmarsh_harbor`)
 *   - `crt_alpine_borealis_dire_wolf_alpha` (`alpine_frost_ridge`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as forestWardenEntry,
  VARIANT_MATRIX as forestWardenVariants,
} from './crt_emerald_antler_forest_warden.js';
import {
  ASSET_ENTRY as scarabColossusEntry,
  VARIANT_MATRIX as scarabColossusVariants,
} from './crt_canyon_sunsteel_scarab_colossus.js';
import {
  ASSET_ENTRY as reefBehemothEntry,
  VARIANT_MATRIX as reefBehemothVariants,
} from './crt_coastal_pearlback_reef_behemoth.js';
import {
  ASSET_ENTRY as direWolfAlphaEntry,
  VARIANT_MATRIX as direWolfAlphaVariants,
} from './crt_alpine_borealis_dire_wolf_alpha.js';
import { NINE_CANONICAL_POLITY_IDS } from './primordialsRigKit.js';

export const PACK_ID = 'pack_primordial_biome_titans_and_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  forestWardenEntry,
  scarabColossusEntry,
  reefBehemothEntry,
  direWolfAlphaEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_emerald_antler_forest_warden: forestWardenVariants,
  crt_canyon_sunsteel_scarab_colossus: scarabColossusVariants,
  crt_coastal_pearlback_reef_behemoth: reefBehemothVariants,
  crt_alpine_borealis_dire_wolf_alpha: direWolfAlphaVariants,
});

export const PRIMORDIAL_BIOME_LINKS = Object.freeze({
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_emerald_antler_forest_warden',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods']),
      tier: 4,
      role: 'overworld_forest_apex_warden',
      encounterGroup: 'primordial_biome_titans',
      activePhase: 'all_day',
      weight: 1.0,
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_canyon_sunsteel_scarab_colossus',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 4,
      role: 'overworld_canyon_apex_colossus',
      encounterGroup: 'primordial_biome_titans',
      activePhase: 'diurnal_and_dusk',
      weight: 1.0,
    }),
  ]),
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crt_coastal_pearlback_reef_behemoth',
      polityId: 'kingdom_greyharbor_south',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
      tier: 4,
      role: 'overworld_coastal_apex_behemoth',
      encounterGroup: 'primordial_biome_titans',
      activePhase: 'high_and_low_tide',
      weight: 1.0,
    }),
  ]),
  alpine_frost_ridge: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_borealis_dire_wolf_alpha',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak', 'frozen_pass']),
      tier: 4,
      role: 'overworld_alpine_apex_alpha',
      encounterGroup: 'primordial_biome_titans',
      activePhase: 'twilight_and_aurora',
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
  primordialBiomeLinks: PRIMORDIAL_BIOME_LINKS,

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
