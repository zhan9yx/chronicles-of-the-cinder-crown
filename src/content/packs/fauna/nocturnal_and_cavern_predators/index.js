/**
 * @file src/content/packs/fauna/nocturnal_and_cavern_predators/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated nocturnal and
 * subterranean apex predators (`pack_nocturnal_and_cavern_predators`):
 *   - `crt_cavern_dusk_vampire_bat_alpha` (`deepwell_underdark_cavern`)
 *   - `crt_deepwell_armored_cave_centipede` (`deepwell_underdark_cavern`)
 *   - `crt_moonlit_shadow_dire_lynx` (`whispering_forest`)
 *   - `crt_cinder_obsidian_crest_basilisk` (`cinder_charred_thicket`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as vampireBatEntry,
  VARIANT_MATRIX as vampireBatVariants,
} from './crt_cavern_dusk_vampire_bat_alpha.js';
import {
  ASSET_ENTRY as centipedeEntry,
  VARIANT_MATRIX as centipedeVariants,
} from './crt_deepwell_armored_cave_centipede.js';
import {
  ASSET_ENTRY as direLynxEntry,
  VARIANT_MATRIX as direLynxVariants,
} from './crt_moonlit_shadow_dire_lynx.js';
import {
  ASSET_ENTRY as basiliskEntry,
  VARIANT_MATRIX as basiliskVariants,
} from './crt_cinder_obsidian_crest_basilisk.js';
import { NINE_CANONICAL_POLITY_IDS } from './predatorsRigKit.js';

export const PACK_ID = 'pack_nocturnal_and_cavern_predators';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  vampireBatEntry,
  centipedeEntry,
  direLynxEntry,
  basiliskEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_cavern_dusk_vampire_bat_alpha: vampireBatVariants,
  crt_deepwell_armored_cave_centipede: centipedeVariants,
  crt_moonlit_shadow_dire_lynx: direLynxVariants,
  crt_cinder_obsidian_crest_basilisk: basiliskVariants,
});

export const NOCTURNAL_PREDATOR_BIOME_LINKS = Object.freeze({
  deepwell_underdark_cavern: Object.freeze([
    Object.freeze({
      assetId: 'crt_cavern_dusk_vampire_bat_alpha',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['deepwell_underdark_cavern', 'underdark_mycelium_cavern']),
      tier: 4,
      role: 'cavern_aerial_ambush_predator',
      encounterGroup: 'nocturnal_cavern_predators',
      activePhase: 'nocturnal_and_cavern',
      weight: 1.0,
    }),
    Object.freeze({
      assetId: 'crt_deepwell_armored_cave_centipede',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['deepwell_underdark_cavern', 'underdark_mycelium_cavern']),
      tier: 4,
      role: 'cavern_armored_crawler_predator',
      encounterGroup: 'nocturnal_cavern_predators',
      activePhase: 'nocturnal_and_cavern',
      weight: 1.05,
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_moonlit_shadow_dire_lynx',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods']),
      tier: 4,
      role: 'nocturnal_forest_apex_stalker',
      encounterGroup: 'nocturnal_cavern_predators',
      activePhase: 'nocturnal',
      weight: 1.15,
    }),
  ]),
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_cinder_obsidian_crest_basilisk',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands']),
      tier: 4,
      role: 'nocturnal_volcanic_apex_reptile',
      encounterGroup: 'nocturnal_cavern_predators',
      activePhase: 'nocturnal',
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  nocturnalPredatorBiomeLinks: NOCTURNAL_PREDATOR_BIOME_LINKS,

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
