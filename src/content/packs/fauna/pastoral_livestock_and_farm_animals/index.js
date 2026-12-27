/**
 * @file src/content/packs/fauna/pastoral_livestock_and_farm_animals/index.js
 * Pure JS zero-Three.js Pastoral Livestock & Farm Animals Pack
 * (`pack_pastoral_livestock_and_farm_animals`).
 *
 * Four charming articulated rural countryside & village farmstead animals:
 * - `crt_meadow_wooly_bell_sheep`: `wildflower_meadow` / `kingdom_morningstar` (quadruped)
 * - `crt_rivervale_dappled_dairy_cow`: `wildflower_meadow` / `kingdom_morningstar` (quadruped)
 * - `crt_farmstead_copper_crest_rooster`: `wildflower_meadow` / `kingdom_morningstar` (avian)
 * - `crt_village_shepherd_hearth_hound`: `wildflower_meadow` / `kingdom_morningstar` (quadruped)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as sheepEntry,
  VARIANT_MATRIX as sheepVariants,
} from './crt_meadow_wooly_bell_sheep.js';
import {
  ASSET_ENTRY as cowEntry,
  VARIANT_MATRIX as cowVariants,
} from './crt_rivervale_dappled_dairy_cow.js';
import {
  ASSET_ENTRY as roosterEntry,
  VARIANT_MATRIX as roosterVariants,
} from './crt_farmstead_copper_crest_rooster.js';
import {
  ASSET_ENTRY as houndEntry,
  VARIANT_MATRIX as houndVariants,
} from './crt_village_shepherd_hearth_hound.js';

export const PACK_ID = 'pack_pastoral_livestock_and_farm_animals';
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
  sheepEntry,
  cowEntry,
  roosterEntry,
  houndEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_meadow_wooly_bell_sheep: sheepVariants,
  crt_rivervale_dappled_dairy_cow: cowVariants,
  crt_farmstead_copper_crest_rooster: roosterVariants,
  crt_village_shepherd_hearth_hound: houndVariants,
});

export const PASTORAL_FAUNA_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_meadow_wooly_bell_sheep',
      polityId: 'kingdom_morningstar',
      role: 'pastoral_wool_sheep',
      domesticated: true,
      weight: 1.4,
      subBiomes: Object.freeze(['wildflower_meadow', 'pasture_farmland']),
    }),
    Object.freeze({
      assetId: 'crt_rivervale_dappled_dairy_cow',
      polityId: 'kingdom_morningstar',
      role: 'pastoral_dairy_cow',
      domesticated: true,
      weight: 1.25,
      subBiomes: Object.freeze(['wildflower_meadow', 'pasture_farmland']),
    }),
    Object.freeze({
      assetId: 'crt_farmstead_copper_crest_rooster',
      polityId: 'kingdom_morningstar',
      role: 'barnyard_rooster',
      domesticated: true,
      weight: 1.35,
      subBiomes: Object.freeze(['wildflower_meadow', 'pasture_farmland']),
    }),
    Object.freeze({
      assetId: 'crt_village_shepherd_hearth_hound',
      polityId: 'kingdom_morningstar',
      role: 'pastoral_shepherd_dog',
      domesticated: true,
      weight: 1.15,
      subBiomes: Object.freeze(['wildflower_meadow', 'pasture_farmland']),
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
  pastoralFaunaLinks: PASTORAL_FAUNA_LINKS,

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
