/**
 * @file src/content/packs/fauna/steppe_and_canyon_wild_beasts/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated open-steppe
 * and red-canyon wild beasts (`pack_steppe_and_canyon_wild_beasts`, vs = 0.03m):
 *   - `crt_canyon_spined_manticore_stalker` (`amber_canyon_badlands`)
 *   - `crt_steppe_painted_mustang_stallion` (`steppe_windgrass_plateau`)
 *   - `crt_windscar_thunderhorn_bison_bull` (`steppe_windgrass_plateau`)
 *   - `crt_canyon_redscale_giant_pangolin` (`amber_canyon_badlands`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as manticoreEntry,
  VARIANT_MATRIX as manticoreVariants,
} from './crt_canyon_spined_manticore_stalker.js';
import {
  ASSET_ENTRY as mustangEntry,
  VARIANT_MATRIX as mustangVariants,
} from './crt_steppe_painted_mustang_stallion.js';
import {
  ASSET_ENTRY as bisonEntry,
  VARIANT_MATRIX as bisonVariants,
} from './crt_windscar_thunderhorn_bison_bull.js';
import {
  ASSET_ENTRY as pangolinEntry,
  VARIANT_MATRIX as pangolinVariants,
} from './crt_canyon_redscale_giant_pangolin.js';
import { NINE_CANONICAL_POLITY_IDS } from './steppeBeastsRigKit.js';

export const PACK_ID = 'pack_steppe_and_canyon_wild_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  manticoreEntry,
  mustangEntry,
  bisonEntry,
  pangolinEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_canyon_spined_manticore_stalker: manticoreVariants,
  crt_steppe_painted_mustang_stallion: mustangVariants,
  crt_windscar_thunderhorn_bison_bull: bisonVariants,
  crt_canyon_redscale_giant_pangolin: pangolinVariants,
});

export const STEPPE_BEAST_BIOME_LINKS = Object.freeze({
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_canyon_spined_manticore_stalker',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 4,
      role: 'canyon_winged_apex_predator',
      encounterGroup: 'steppe_canyon_wild_beasts',
      weight: 0.9,
    }),
    Object.freeze({
      assetId: 'crt_canyon_redscale_giant_pangolin',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 3,
      role: 'canyon_armored_burrower',
      encounterGroup: 'steppe_canyon_wild_beasts',
      weight: 1.15,
    }),
  ]),
  steppe_windgrass_plateau: Object.freeze([
    Object.freeze({
      assetId: 'crt_steppe_painted_mustang_stallion',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['steppe_windgrass_plateau', 'windscar_prairie']),
      tier: 2,
      role: 'steppe_wild_herd_stallion',
      encounterGroup: 'steppe_canyon_wild_beasts',
      weight: 1.3,
    }),
    Object.freeze({
      assetId: 'crt_windscar_thunderhorn_bison_bull',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['steppe_windgrass_plateau', 'windscar_prairie']),
      tier: 3,
      role: 'steppe_megafauna_bull',
      encounterGroup: 'steppe_canyon_wild_beasts',
      weight: 1.05,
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
  steppeBeastBiomeLinks: STEPPE_BEAST_BIOME_LINKS,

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
