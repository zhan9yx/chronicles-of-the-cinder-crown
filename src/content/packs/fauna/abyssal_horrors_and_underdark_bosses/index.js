/**
 * @file src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/index.js
 * Pure zero-Three.js lazy aggregation pack for four endgame delve sanctum boss
 * monsters (`pack_abyssal_horrors_and_underdark_bosses`):
 *   - `crt_underdark_myconid_spore_sovereign` (`underdark_mycelium_cavern`)
 *   - `crt_deepwell_amethyst_crystal_sentinel` (`underdark_mycelium_cavern`)
 *   - `crt_cinder_ember_salamander_tyrant` (`cinder_charred_thicket`)
 *   - `crt_alpine_glacial_rune_colossus` (`alpine_frost_ridge`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as sporeSovereignEntry,
  VARIANT_MATRIX as sporeSovereignVariants,
} from './crt_underdark_myconid_spore_sovereign.js';
import {
  ASSET_ENTRY as crystalSentinelEntry,
  VARIANT_MATRIX as crystalSentinelVariants,
} from './crt_deepwell_amethyst_crystal_sentinel.js';
import {
  ASSET_ENTRY as salamanderTyrantEntry,
  VARIANT_MATRIX as salamanderTyrantVariants,
} from './crt_cinder_ember_salamander_tyrant.js';
import {
  ASSET_ENTRY as glacialColossusEntry,
  VARIANT_MATRIX as glacialColossusVariants,
} from './crt_alpine_glacial_rune_colossus.js';
import { NINE_CANONICAL_POLITY_IDS } from './abyssalBossRigKit.js';

export const PACK_ID = 'pack_abyssal_horrors_and_underdark_bosses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  sporeSovereignEntry,
  crystalSentinelEntry,
  salamanderTyrantEntry,
  glacialColossusEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_underdark_myconid_spore_sovereign: sporeSovereignVariants,
  crt_deepwell_amethyst_crystal_sentinel: crystalSentinelVariants,
  crt_cinder_ember_salamander_tyrant: salamanderTyrantVariants,
  crt_alpine_glacial_rune_colossus: glacialColossusVariants,
});

export const ABYSSAL_BOSS_BIOME_LINKS = Object.freeze({
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'crt_underdark_myconid_spore_sovereign',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_underdark_cavern']),
      tier: 5,
      role: 'underdark_sanctum_boss',
      encounterGroup: 'abyssal_delve_bosses',
      weight: 1.0,
    }),
    Object.freeze({
      assetId: 'crt_deepwell_amethyst_crystal_sentinel',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_underdark_cavern']),
      tier: 5,
      role: 'deepwell_sanctum_boss',
      encounterGroup: 'abyssal_delve_bosses',
      weight: 1.0,
    }),
  ]),
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_cinder_ember_salamander_tyrant',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands']),
      tier: 5,
      role: 'cinder_abyss_sanctum_boss',
      encounterGroup: 'abyssal_delve_bosses',
      weight: 1.0,
    }),
  ]),
  alpine_frost_ridge: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_glacial_rune_colossus',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['alpine_frost_ridge', 'glacier_alpine_tundra']),
      tier: 5,
      role: 'frostpeak_sanctum_boss',
      encounterGroup: 'abyssal_delve_bosses',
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
  abyssalBossBiomeLinks: ABYSSAL_BOSS_BIOME_LINKS,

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
