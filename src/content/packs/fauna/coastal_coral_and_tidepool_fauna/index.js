/**
 * @file src/content/packs/fauna/coastal_coral_and_tidepool_fauna/index.js
 * Pure-JS zero-Three.js Coastal, Marsh & Tidepool Living-World Wildlife Pack
 * (`pack_coastal_coral_and_tidepool_fauna`).
 *
 * Four articulated coastal and wetland wildlife creatures:
 * - `crt_coastal_crested_sea_albatross`: `coastal_saltmarsh_harbor` (winged_drake)
 * - `crt_coastal_armored_hermit_spire_crab`: `coastal_saltmarsh_harbor` (arachnid)
 * - `crt_marsh_emerald_crested_heron`: `mistfen_willow_mire` (avian)
 * - `crt_coastal_spotted_harbor_otter_pup`: `coastal_saltmarsh_harbor` (quadruped)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as albatrossEntry,
  VARIANT_MATRIX as albatrossVariants,
} from './crt_coastal_crested_sea_albatross.js';
import {
  ASSET_ENTRY as hermitCrabEntry,
  VARIANT_MATRIX as hermitCrabVariants,
} from './crt_coastal_armored_hermit_spire_crab.js';
import {
  ASSET_ENTRY as marshHeronEntry,
  VARIANT_MATRIX as marshHeronVariants,
} from './crt_marsh_emerald_crested_heron.js';
import {
  ASSET_ENTRY as harborOtterEntry,
  VARIANT_MATRIX as harborOtterVariants,
} from './crt_coastal_spotted_harbor_otter_pup.js';

export const PACK_ID = 'pack_coastal_coral_and_tidepool_fauna';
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
  albatrossEntry,
  hermitCrabEntry,
  marshHeronEntry,
  harborOtterEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_coastal_crested_sea_albatross: albatrossVariants,
  crt_coastal_armored_hermit_spire_crab: hermitCrabVariants,
  crt_marsh_emerald_crested_heron: marshHeronVariants,
  crt_coastal_spotted_harbor_otter_pup: harborOtterVariants,
});

export const COASTAL_FAUNA_BIOME_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crt_coastal_crested_sea_albatross',
      polityId: 'kingdom_greyharbor_south',
      role: 'harbor_piling_seabird',
      rideable: false,
      weight: 1.25,
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    }),
    Object.freeze({
      assetId: 'crt_coastal_armored_hermit_spire_crab',
      polityId: 'kingdom_greyharbor_south',
      role: 'tidepool_coral_scavenger',
      rideable: false,
      weight: 1.15,
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    }),
    Object.freeze({
      assetId: 'crt_coastal_spotted_harbor_otter_pup',
      polityId: 'kingdom_greyharbor_south',
      role: 'harbor_companion_wildlife',
      rideable: false,
      weight: 1.3,
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_marsh_emerald_crested_heron',
      polityId: 'neutral_mistfen_apothecary_coven',
      role: 'marsh_reed_wader',
      rideable: false,
      weight: 1.3,
      subBiomes: Object.freeze(['mistfen_willow_mire', 'wetland_bog']),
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
  coastalFaunaBiomeLinks: COASTAL_FAUNA_BIOME_LINKS,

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
