/**
 * @file src/content/packs/fauna/coastal_and_abyssal_monsters/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated coastal,
 * tide-cave, and pirate-cove sea monsters (`pack_coastal_and_abyssal_monsters`):
 *   - `cfam_mar_reef_krakenspawn_brute` (`coastal_saltmarsh_harbor`, ~2.20m)
 *   - `cfam_mar_drowned_corsair_revenant` (`coastal_saltmarsh_harbor`, ~1.88m)
 *   - `cfam_mar_tidal_shellback_snapper` (`coastal_saltmarsh_harbor`, ~2.10m x 1.20m)
 *   - `cfam_mar_storm_siren_harpy` (`coastal_saltmarsh_harbor`, ~1.95m)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, strict canonical non-matte
 * semantic materials only, exact LOD0/LOD1 grounding (`minY === 0`), zero
 * floating components, and `drawCalls <= 18` per monster.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as reefKrakenspawnEntry,
  VARIANT_MATRIX as reefKrakenspawnVariants,
} from './cfam_mar_reef_krakenspawn_brute.js';
import {
  ASSET_ENTRY as drownedCorsairEntry,
  VARIANT_MATRIX as drownedCorsairVariants,
} from './cfam_mar_drowned_corsair_revenant.js';
import {
  ASSET_ENTRY as shellbackSnapperEntry,
  VARIANT_MATRIX as shellbackSnapperVariants,
} from './cfam_mar_tidal_shellback_snapper.js';
import {
  ASSET_ENTRY as stormSirenEntry,
  VARIANT_MATRIX as stormSirenVariants,
} from './cfam_mar_storm_siren_harpy.js';

export const PACK_ID = 'pack_coastal_and_abyssal_monsters';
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
  reefKrakenspawnEntry,
  drownedCorsairEntry,
  shellbackSnapperEntry,
  stormSirenEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_mar_reef_krakenspawn_brute: reefKrakenspawnVariants,
  cfam_mar_drowned_corsair_revenant: drownedCorsairVariants,
  cfam_mar_tidal_shellback_snapper: shellbackSnapperVariants,
  cfam_mar_storm_siren_harpy: stormSirenVariants,
});

const SHARED_MONSTER_SPAWNS = Object.freeze([
  Object.freeze({
    assetId: 'cfam_mar_reef_krakenspawn_brute',
    tier: 2,
    role: 'tide_cave_brute',
    encounterGroup: 'coastal_abyssal',
    dimensionsM: Object.freeze({ width: 1.9, height: 2.2, length: 1.3 }),
  }),
  Object.freeze({
    assetId: 'cfam_mar_drowned_corsair_revenant',
    tier: 2,
    role: 'pirate_cove_undead',
    encounterGroup: 'drowned_crew',
    dimensionsM: Object.freeze({ width: 1.28, height: 1.88, length: 1.02 }),
  }),
  Object.freeze({
    assetId: 'cfam_mar_tidal_shellback_snapper',
    tier: 2,
    role: 'tidal_reef_juggernaut',
    encounterGroup: 'coastal_abyssal',
    dimensionsM: Object.freeze({ width: 1.55, height: 1.2, length: 2.1 }),
  }),
  Object.freeze({
    assetId: 'cfam_mar_storm_siren_harpy',
    tier: 2,
    role: 'cliff_storm_harpy',
    encounterGroup: 'coastal_aerial',
    dimensionsM: Object.freeze({ width: 2.55, height: 1.95, length: 1.1 }),
  }),
]);

export const COASTAL_MONSTER_BIOME_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    assetIds: Object.freeze(ENTRIES.map((e) => e.id)),
    spawns: SHARED_MONSTER_SPAWNS,
    encounterZone: 'saltmarsh_tide_caves_and_pirate_cove',
  }),
  coastal_harbor: Object.freeze({
    biomeId: 'coastal_harbor',
    assetIds: Object.freeze(ENTRIES.map((e) => e.id)),
    spawns: SHARED_MONSTER_SPAWNS,
    encounterZone: 'outer_harbor_reefs_and_sea_cliffs',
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
  coastalMonsterBiomeLinks: COASTAL_MONSTER_BIOME_LINKS,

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
