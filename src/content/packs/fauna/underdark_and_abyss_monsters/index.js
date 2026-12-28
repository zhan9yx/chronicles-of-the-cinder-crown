/**
 * @file src/content/packs/fauna/underdark_and_abyss_monsters/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated subterranean
 * Underdark & Deepwell karst monsters (`pack_underdark_and_abyss_monsters`):
 *   - `cfam_udk_myconid_spore_colossus` (`underdark_mycelium_cavern`)
 *   - `cfam_udk_crystal_golem_sentinel` (`deepwell_salt_karst_darkriver`)
 *   - `cfam_udk_abyssal_hook_horror` (`underdark_mycelium_cavern`)
 *   - `cfam_karst_salt_basilisk_drake` (`deepwell_salt_karst_darkriver`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, strict canonical non-matte
 * semantic materials only, exact LOD0/LOD1 grounding (`minY === 0`), zero
 * floating components, and `drawCalls <= 18` per monster.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as myconidColossusEntry,
  VARIANT_MATRIX as myconidColossusVariants,
} from './cfam_udk_myconid_spore_colossus.js';
import {
  ASSET_ENTRY as crystalGolemEntry,
  VARIANT_MATRIX as crystalGolemVariants,
} from './cfam_udk_crystal_golem_sentinel.js';
import {
  ASSET_ENTRY as hookHorrorEntry,
  VARIANT_MATRIX as hookHorrorVariants,
} from './cfam_udk_abyssal_hook_horror.js';
import {
  ASSET_ENTRY as basiliskDrakeEntry,
  VARIANT_MATRIX as basiliskDrakeVariants,
} from './cfam_karst_salt_basilisk_drake.js';

export const PACK_ID = 'pack_underdark_and_abyss_monsters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const ENTRIES = Object.freeze([
  myconidColossusEntry,
  crystalGolemEntry,
  hookHorrorEntry,
  basiliskDrakeEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_udk_myconid_spore_colossus: myconidColossusVariants,
  cfam_udk_crystal_golem_sentinel: crystalGolemVariants,
  cfam_udk_abyssal_hook_horror: hookHorrorVariants,
  cfam_karst_salt_basilisk_drake: basiliskDrakeVariants,
});

export const UNDERDARK_MONSTER_BIOME_LINKS = Object.freeze({
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'cfam_udk_myconid_spore_colossus',
      subBiomes: Object.freeze(['underdark_mycelium_cavern']),
      tier: 3,
      role: 'fungal_guardian_brute',
      encounterGroup: 'underdark_mycelium_monsters',
      dimensionsM: Object.freeze({ width: 1.9, height: 2.35, length: 1.35 }),
    }),
    Object.freeze({
      assetId: 'cfam_udk_abyssal_hook_horror',
      subBiomes: Object.freeze(['underdark_mycelium_cavern']),
      tier: 3,
      role: 'cavern_chitin_predator',
      encounterGroup: 'underdark_mycelium_monsters',
      dimensionsM: Object.freeze({ width: 1.85, height: 2.15, length: 1.75 }),
    }),
  ]),
  deepwell_salt_karst_darkriver: Object.freeze([
    Object.freeze({
      assetId: 'cfam_udk_crystal_golem_sentinel',
      subBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
      tier: 3,
      role: 'quartz_construct_sentinel',
      encounterGroup: 'deepwell_karst_monsters',
      dimensionsM: Object.freeze({ width: 1.9, height: 2.4, length: 1.05 }),
    }),
    Object.freeze({
      assetId: 'cfam_karst_salt_basilisk_drake',
      subBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
      tier: 3,
      role: 'petrifying_karst_drake',
      encounterGroup: 'deepwell_karst_monsters',
      dimensionsM: Object.freeze({ width: 1.35, height: 1.15, length: 2.3 }),
    }),
  ]),
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  underdarkMonsterBiomeLinks: UNDERDARK_MONSTER_BIOME_LINKS,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) {
        if (inst && typeof inst.dispose === 'function') inst.dispose();
      }
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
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

export default pack;
