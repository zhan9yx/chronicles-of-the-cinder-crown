/**
 * @file src/content/packs/fauna/mistfen_bog_and_marsh_monsters/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated Mistfen
 * willow-mire bog and marshland monsters (`pack_mistfen_bog_and_marsh_monsters`,
 * vs = 0.028m..0.032m):
 *   - `crt_mistfen_twoheaded_bog_hydra` (`mistfen_willow_mire`)
 *   - `crt_mistfen_fen_witch_bog_hag` (`mistfen_willow_mire`)
 *   - `crt_mistfen_giant_lantern_toad_brute` (`mistfen_willow_mire`)
 *   - `crt_mistfen_weeping_willow_rot_stalker` (`mistfen_willow_mire`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as hydraEntry,
  VARIANT_MATRIX as hydraVariants,
} from './crt_mistfen_twoheaded_bog_hydra.js';
import {
  ASSET_ENTRY as hagEntry,
  VARIANT_MATRIX as hagVariants,
} from './crt_mistfen_fen_witch_bog_hag.js';
import {
  ASSET_ENTRY as toadEntry,
  VARIANT_MATRIX as toadVariants,
} from './crt_mistfen_giant_lantern_toad_brute.js';
import {
  ASSET_ENTRY as stalkerEntry,
  VARIANT_MATRIX as stalkerVariants,
} from './crt_mistfen_weeping_willow_rot_stalker.js';
import { NINE_CANONICAL_POLITY_IDS } from './mistfenRigKit.js';

export const PACK_ID = 'pack_mistfen_bog_and_marsh_monsters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  hydraEntry,
  hagEntry,
  toadEntry,
  stalkerEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_mistfen_twoheaded_bog_hydra: hydraVariants,
  crt_mistfen_fen_witch_bog_hag: hagVariants,
  crt_mistfen_giant_lantern_toad_brute: toadVariants,
  crt_mistfen_weeping_willow_rot_stalker: stalkerVariants,
});

export const MISTFEN_MONSTER_BIOME_LINKS = Object.freeze({
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_mistfen_twoheaded_bog_hydra',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 4,
      role: 'marsh_apex_hydra',
      encounterGroup: 'mistfen_bog_monsters',
      weight: 0.9,
    }),
    Object.freeze({
      assetId: 'crt_mistfen_fen_witch_bog_hag',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 3,
      role: 'bog_coven_hag',
      encounterGroup: 'mistfen_bog_monsters',
      weight: 1.15,
    }),
    Object.freeze({
      assetId: 'crt_mistfen_giant_lantern_toad_brute',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 3,
      role: 'lantern_toad_brute',
      encounterGroup: 'mistfen_bog_monsters',
      weight: 1.25,
    }),
    Object.freeze({
      assetId: 'crt_mistfen_weeping_willow_rot_stalker',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 4,
      role: 'willow_treant_stalker',
      encounterGroup: 'mistfen_bog_monsters',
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
  mistfenMonsterBiomeLinks: MISTFEN_MONSTER_BIOME_LINKS,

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
