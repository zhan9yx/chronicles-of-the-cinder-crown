/**
 * @file src/content/packs/fauna/stronghold_elite_champions_and_brutes/index.js
 * Pure zero-Three.js lazy aggregation pack for four T3 stronghold elite
 * bruisers & faction mini-bosses (`pack_stronghold_elite_champions_and_brutes`,
 * vs = 0.024m..0.033m):
 *   - `crt_elite_orc_ironclad_siegebreaker` (`terracotta_canyon`, `orc_ironclad_warband`)
 *   - `crt_elite_goblin_clockwork_bombardier` (`wildflower_meadow`, `goblin_sapper_guild`)
 *   - `crt_elite_cinder_obsidian_juggernaut` (`cinder_charred_thicket`, `cinder_crown_cult`)
 *   - `crt_elite_sunken_bell_plague_executioner` (`mistfen_willow_mire`, `sunken_bell_scourge`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as orcSiegebreakerEntry,
  VARIANT_MATRIX as orcSiegebreakerVariants,
} from './crt_elite_orc_ironclad_siegebreaker.js';
import {
  ASSET_ENTRY as goblinBombardierEntry,
  VARIANT_MATRIX as goblinBombardierVariants,
} from './crt_elite_goblin_clockwork_bombardier.js';
import {
  ASSET_ENTRY as cinderJuggernautEntry,
  VARIANT_MATRIX as cinderJuggernautVariants,
} from './crt_elite_cinder_obsidian_juggernaut.js';
import {
  ASSET_ENTRY as sunkenBellExecutionerEntry,
  VARIANT_MATRIX as sunkenBellExecutionerVariants,
} from './crt_elite_sunken_bell_plague_executioner.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PACK_POLITY_IDS,
  STRONGHOLD_FACTION_POLITY_IDS,
} from './eliteRigKit.js';

export const PACK_ID = 'pack_stronghold_elite_champions_and_brutes';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS, PACK_POLITY_IDS, STRONGHOLD_FACTION_POLITY_IDS };

export const ENTRIES = Object.freeze([
  orcSiegebreakerEntry,
  goblinBombardierEntry,
  cinderJuggernautEntry,
  sunkenBellExecutionerEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_elite_orc_ironclad_siegebreaker: orcSiegebreakerVariants,
  crt_elite_goblin_clockwork_bombardier: goblinBombardierVariants,
  crt_elite_cinder_obsidian_juggernaut: cinderJuggernautVariants,
  crt_elite_sunken_bell_plague_executioner: sunkenBellExecutionerVariants,
});

export const STRONGHOLD_ELITE_LINKS = Object.freeze({
  terracotta_canyon: Object.freeze([
    Object.freeze({
      assetId: 'crt_elite_orc_ironclad_siegebreaker',
      polityId: 'orc_ironclad_warband',
      faction: 'orc_warband',
      subBiomes: Object.freeze(['terracotta_canyon', 'highland_steppe', 'orc_rib_palisade_warcamp']),
      tier: 3,
      role: 'stronghold_siege_captain',
      encounterGroup: 'stronghold_elite_champions_and_brutes',
      weight: 1.0,
    }),
  ]),
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_elite_goblin_clockwork_bombardier',
      polityId: 'goblin_sapper_guild',
      faction: 'goblin_raiders',
      subBiomes: Object.freeze(['wildflower_meadow', 'whispering_forest', 'goblin_watchtower_camp']),
      tier: 3,
      role: 'stronghold_sapper_ace',
      encounterGroup: 'stronghold_elite_champions_and_brutes',
      weight: 0.95,
    }),
  ]),
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_elite_cinder_obsidian_juggernaut',
      polityId: 'cinder_crown_cult',
      faction: 'cinder_crown_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
      tier: 3,
      role: 'stronghold_obsidian_juggernaut',
      encounterGroup: 'stronghold_elite_champions_and_brutes',
      weight: 1.0,
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_elite_sunken_bell_plague_executioner',
      polityId: 'sunken_bell_scourge',
      faction: 'sunken_bell_scourge',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'skeleton_sunken_crypt_camp']),
      tier: 3,
      role: 'stronghold_plague_executioner',
      encounterGroup: 'stronghold_elite_champions_and_brutes',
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
  strongholdEliteLinks: STRONGHOLD_ELITE_LINKS,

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
