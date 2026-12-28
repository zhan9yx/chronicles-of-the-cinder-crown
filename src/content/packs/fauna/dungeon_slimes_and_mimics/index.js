/**
 * @file src/content/packs/fauna/dungeon_slimes_and_mimics/index.js
 * Pure zero-Three.js lazy aggregation pack for four classic fantasy dungeon
 * monsters (`pack_dungeon_slimes_and_mimics`):
 *   - `cfam_dng_treasure_chest_mimic` (`deepwell_salt_karst_darkriver`, ~1.25m x 1.15m)
 *   - `cfam_dng_amber_gel_cube_slime` (`mistfen_willow_mire`, ~1.50m x 1.45m)
 *   - `cfam_dng_stone_gargoyle_percher` (`cinder_charred_thicket`, ~1.65m x 1.85m)
 *   - `cfam_dng_floating_eye_observer` (`underdark_mycelium_cavern`, ~1.45m x 1.65m)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, strict canonical non-matte
 * semantic materials only, exact LOD0/LOD1 grounding (`minY === 0`), zero
 * floating components, and `drawCalls <= 18` per monster.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as treasureMimicEntry,
  VARIANT_MATRIX as treasureMimicVariants,
} from './cfam_dng_treasure_chest_mimic.js';
import {
  ASSET_ENTRY as amberGelCubeEntry,
  VARIANT_MATRIX as amberGelCubeVariants,
} from './cfam_dng_amber_gel_cube_slime.js';
import {
  ASSET_ENTRY as stoneGargoyleEntry,
  VARIANT_MATRIX as stoneGargoyleVariants,
} from './cfam_dng_stone_gargoyle_percher.js';
import {
  ASSET_ENTRY as floatingEyeEntry,
  VARIANT_MATRIX as floatingEyeVariants,
} from './cfam_dng_floating_eye_observer.js';

export const PACK_ID = 'pack_dungeon_slimes_and_mimics';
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
  treasureMimicEntry,
  amberGelCubeEntry,
  stoneGargoyleEntry,
  floatingEyeEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_dng_treasure_chest_mimic: treasureMimicVariants,
  cfam_dng_amber_gel_cube_slime: amberGelCubeVariants,
  cfam_dng_stone_gargoyle_percher: stoneGargoyleVariants,
  cfam_dng_floating_eye_observer: floatingEyeVariants,
});

export const DUNGEON_MONSTER_LINKS = Object.freeze({
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'cfam_dng_floating_eye_observer',
      subBiomes: Object.freeze(['underdark_mycelium_cavern']),
      tier: 3,
      role: 'ocular_ray_apex_horror',
      encounterGroup: 'underdark_dungeon_horrors',
      dimensionsM: Object.freeze({ width: 1.45, height: 1.65, length: 1.2 }),
    }),
  ]),
  deepwell_salt_karst_darkriver: Object.freeze([
    Object.freeze({
      assetId: 'cfam_dng_treasure_chest_mimic',
      subBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
      tier: 2,
      role: 'vault_ambush_mimic',
      encounterGroup: 'deepwell_dungeon_traps',
      dimensionsM: Object.freeze({ width: 1.25, height: 1.15, length: 1.15 }),
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'cfam_dng_amber_gel_cube_slime',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 2,
      role: 'sunken_ruin_gel_cube',
      encounterGroup: 'mistfen_ruin_oozes',
      dimensionsM: Object.freeze({ width: 1.55, height: 1.45, length: 1.45 }),
    }),
  ]),
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'cfam_dng_stone_gargoyle_percher',
      subBiomes: Object.freeze(['cinder_charred_thicket']),
      tier: 2,
      role: 'ruin_stone_sentinel',
      encounterGroup: 'cinder_ruin_sentinels',
      dimensionsM: Object.freeze({ width: 1.65, height: 1.85, length: 1.2 }),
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
  dungeonMonsterLinks: DUNGEON_MONSTER_LINKS,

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
