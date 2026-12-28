/**
 * @file src/content/packs/fauna/wilderness_prey_and_herds/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated open-world
 * herbivore and regional prey wildlife species (`pack_wilderness_prey_and_herds`):
 *   - `crt_meadow_sunlit_whitetail_doe` (`wildflower_meadow`, vs = 0.028m)
 *   - `crt_alpine_craghorn_ibex_buck` (`alpine_snowpeak`, vs = 0.030m)
 *   - `crt_canyon_sandrunner_oryx_gazelle` (`amber_canyon_badlands`, vs = 0.028m)
 *   - `crt_emerald_bristleback_woodland_sow` (`whispering_forest`, vs = 0.028m)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as doeEntry,
  VARIANT_MATRIX as doeVariants,
} from './crt_meadow_sunlit_whitetail_doe.js';
import {
  ASSET_ENTRY as ibexEntry,
  VARIANT_MATRIX as ibexVariants,
} from './crt_alpine_craghorn_ibex_buck.js';
import {
  ASSET_ENTRY as oryxEntry,
  VARIANT_MATRIX as oryxVariants,
} from './crt_canyon_sandrunner_oryx_gazelle.js';
import {
  ASSET_ENTRY as sowEntry,
  VARIANT_MATRIX as sowVariants,
} from './crt_emerald_bristleback_woodland_sow.js';
import { NINE_CANONICAL_POLITY_IDS } from './wildernessHerdsRigKit.js';

export const PACK_ID = 'pack_wilderness_prey_and_herds';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  doeEntry,
  ibexEntry,
  oryxEntry,
  sowEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_meadow_sunlit_whitetail_doe: doeVariants,
  crt_alpine_craghorn_ibex_buck: ibexVariants,
  crt_canyon_sandrunner_oryx_gazelle: oryxVariants,
  crt_emerald_bristleback_woodland_sow: sowVariants,
});

export const HERD_BIOME_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_meadow_sunlit_whitetail_doe',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['wildflower_meadow', 'sunlit_glade']),
      tier: 1,
      role: 'meadow_herd_grazer',
      trophicTier: 'herbivore_prey',
      encounterGroup: 'wilderness_prey_and_herds',
      weight: 1.4,
    }),
  ]),
  alpine_snowpeak: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_craghorn_ibex_buck',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['alpine_snowpeak', 'granite_scree_ridge']),
      tier: 2,
      role: 'alpine_cliff_herd_buck',
      trophicTier: 'herbivore_prey',
      encounterGroup: 'wilderness_prey_and_herds',
      weight: 1.15,
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_canyon_sandrunner_oryx_gazelle',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 2,
      role: 'canyon_swift_herd_antelope',
      trophicTier: 'herbivore_prey',
      encounterGroup: 'wilderness_prey_and_herds',
      weight: 1.25,
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_emerald_bristleback_woodland_sow',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'mossy_oldgrowth']),
      tier: 2,
      role: 'forest_understory_rooter',
      trophicTier: 'omnivore_prey',
      encounterGroup: 'wilderness_prey_and_herds',
      weight: 1.2,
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
  herdBiomeLinks: HERD_BIOME_LINKS,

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
