/**
 * @file src/content/packs/fauna/desert_canyon_mythic_monsters/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated desert and
 * amber-canyon mythic enemies (`pack_desert_canyon_mythic_monsters`,
 * vs = 0.028m..0.032m):
 *   - `crt_desert_dunespine_sand_wyrm` (`amber_canyon_badlands`)
 *   - `crt_canyon_terracotta_tomb_guardian` (`amber_canyon_badlands`)
 *   - `crt_desert_sunscar_jackal_stalker` (`amber_canyon_badlands`)
 *   - `crt_oasis_gilded_sphinx_lion` (`amber_canyon_badlands`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as sandWyrmEntry,
  VARIANT_MATRIX as sandWyrmVariants,
} from './crt_desert_dunespine_sand_wyrm.js';
import {
  ASSET_ENTRY as tombGuardianEntry,
  VARIANT_MATRIX as tombGuardianVariants,
} from './crt_canyon_terracotta_tomb_guardian.js';
import {
  ASSET_ENTRY as jackalStalkerEntry,
  VARIANT_MATRIX as jackalStalkerVariants,
} from './crt_desert_sunscar_jackal_stalker.js';
import {
  ASSET_ENTRY as sphinxLionEntry,
  VARIANT_MATRIX as sphinxLionVariants,
} from './crt_oasis_gilded_sphinx_lion.js';
import { NINE_CANONICAL_POLITY_IDS } from './desertMonsterRigKit.js';

export const PACK_ID = 'pack_desert_canyon_mythic_monsters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  sandWyrmEntry,
  tombGuardianEntry,
  jackalStalkerEntry,
  sphinxLionEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_desert_dunespine_sand_wyrm: sandWyrmVariants,
  crt_canyon_terracotta_tomb_guardian: tombGuardianVariants,
  crt_desert_sunscar_jackal_stalker: jackalStalkerVariants,
  crt_oasis_gilded_sphinx_lion: sphinxLionVariants,
});

export const DESERT_MONSTER_BIOME_LINKS = Object.freeze({
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_desert_dunespine_sand_wyrm',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 4,
      role: 'apex_sand_burrower_wyrm',
      encounterGroup: 'desert_canyon_mythic_monsters',
      weight: 0.9,
    }),
    Object.freeze({
      assetId: 'crt_canyon_terracotta_tomb_guardian',
      polityId: 'neutral_clockwork_relic_expedition',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 4,
      role: 'ancient_temple_sentinel',
      encounterGroup: 'desert_canyon_mythic_monsters',
      weight: 1.0,
    }),
    Object.freeze({
      assetId: 'crt_desert_sunscar_jackal_stalker',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa', 'windscar_prairie']),
      tier: 2,
      role: 'canyon_pack_stalker',
      encounterGroup: 'desert_canyon_mythic_monsters',
      weight: 1.35,
    }),
    Object.freeze({
      assetId: 'crt_oasis_gilded_sphinx_lion',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 4,
      role: 'winged_oasis_sphinx_guardian',
      encounterGroup: 'desert_canyon_mythic_monsters',
      weight: 0.85,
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
  desertMonsterBiomeLinks: DESERT_MONSTER_BIOME_LINKS,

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
