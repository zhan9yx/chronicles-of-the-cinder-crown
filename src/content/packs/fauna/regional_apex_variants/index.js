/**
 * @file src/content/packs/fauna/regional_apex_variants/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated sub-biome apex
 * mini-boss monsters (`pack_regional_apex_variants`):
 *   - `cfam_cinder_magma_behemoth_crab` (`cinder_charred_thicket`)
 *   - `cfam_mire_lantern_bog_stalker` (`mistfen_willow_mire`)
 *   - `cfam_sandstone_dune_scorpion_king` (`amber_canyon_badlands`, `red_mesa`)
 *   - `cfam_frostspine_glacier_yeti_alpha` (`alpine_frost_ridge`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, strict canonical non-matte
 * semantic materials only, exact LOD0/LOD1 grounding (`minY === 0`), zero
 * floating components, and `drawCalls <= 18` per apex monster.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as cinderCrabEntry,
  VARIANT_MATRIX as cinderCrabVariants,
} from './cfam_cinder_magma_behemoth_crab.js';
import {
  ASSET_ENTRY as mireStalkerEntry,
  VARIANT_MATRIX as mireStalkerVariants,
} from './cfam_mire_lantern_bog_stalker.js';
import {
  ASSET_ENTRY as duneScorpionEntry,
  VARIANT_MATRIX as duneScorpionVariants,
} from './cfam_sandstone_dune_scorpion_king.js';
import {
  ASSET_ENTRY as frostYetiEntry,
  VARIANT_MATRIX as frostYetiVariants,
} from './cfam_frostspine_glacier_yeti_alpha.js';

export const PACK_ID = 'pack_regional_apex_variants';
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
  cinderCrabEntry,
  mireStalkerEntry,
  duneScorpionEntry,
  frostYetiEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_cinder_magma_behemoth_crab: cinderCrabVariants,
  cfam_mire_lantern_bog_stalker: mireStalkerVariants,
  cfam_sandstone_dune_scorpion_king: duneScorpionVariants,
  cfam_frostspine_glacier_yeti_alpha: frostYetiVariants,
});

export const APEX_SUB_BIOME_LINKS = Object.freeze({
  cinder_charred_thicket: Object.freeze({
    assetId: 'cfam_cinder_magma_behemoth_crab',
    subBiomes: Object.freeze(['cinder_charred_thicket']),
    tier: 3,
    role: 'caldera_apex_mini_boss',
    encounterGroup: 'volcanic_apex',
    dimensionsM: Object.freeze({ width: 2.2, height: 1.35, length: 1.55 }),
  }),
  mistfen_willow_mire: Object.freeze({
    assetId: 'cfam_mire_lantern_bog_stalker',
    subBiomes: Object.freeze(['mistfen_willow_mire']),
    tier: 3,
    role: 'mire_lure_apex_mini_boss',
    encounterGroup: 'wetland_apex',
    dimensionsM: Object.freeze({ width: 1.2, height: 2.45, length: 1.15 }),
  }),
  amber_canyon_badlands: Object.freeze({
    assetId: 'cfam_sandstone_dune_scorpion_king',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    tier: 3,
    role: 'badlands_apex_mini_boss',
    encounterGroup: 'desert_apex',
    dimensionsM: Object.freeze({ width: 1.85, height: 1.5, length: 2.6 }),
  }),
  alpine_frost_ridge: Object.freeze({
    assetId: 'cfam_frostspine_glacier_yeti_alpha',
    subBiomes: Object.freeze(['alpine_frost_ridge']),
    tier: 3,
    role: 'glacier_apex_mini_boss',
    encounterGroup: 'alpine_apex',
    dimensionsM: Object.freeze({ width: 1.9, height: 2.5, length: 1.2 }),
  }),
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
  apexSubBiomeLinks: APEX_SUB_BIOME_LINKS,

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
