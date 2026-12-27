/**
 * @file src/content/packs/fauna/regional_mounts_and_packbeasts/index.js
 * Pure JS zero-Three.js Regional Caravan Mounts & Pack-Beasts Pack
 * (`pack_regional_mounts_and_packbeasts`).
 *
 * Four articulated ridable/pack mounts supporting multi-biome caravan convoy routes
 * (`compute_caravan_convoy_slots` in `npc_social_group.rs`):
 * - `mnt_des_caravan_dromedary_camel`: `amber_canyon_badlands`
 * - `mnt_stp_armored_steppe_steed`: `steppe_grassland`, `windscar_prairie`
 * - `mnt_alp_frosthorn_pack_yak`: `alpine_frost_ridge`, `highland_windswept_larch`
 * - `mnt_udk_giant_glow_pack_beetle`: `underdark_mycelium_cavern`
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as camelEntry,
  VARIANT_MATRIX as camelVariants,
} from './mnt_des_caravan_dromedary_camel.js';
import {
  ASSET_ENTRY as steppeSteedEntry,
  VARIANT_MATRIX as steppeSteedVariants,
} from './mnt_stp_armored_steppe_steed.js';
import {
  ASSET_ENTRY as packYakEntry,
  VARIANT_MATRIX as packYakVariants,
} from './mnt_alp_frosthorn_pack_yak.js';
import {
  ASSET_ENTRY as glowBeetleEntry,
  VARIANT_MATRIX as glowBeetleVariants,
} from './mnt_udk_giant_glow_pack_beetle.js';

export const PACK_ID = 'pack_regional_mounts_and_packbeasts';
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
  camelEntry,
  steppeSteedEntry,
  packYakEntry,
  glowBeetleEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  mnt_des_caravan_dromedary_camel: camelVariants,
  mnt_stp_armored_steppe_steed: steppeSteedVariants,
  mnt_alp_frosthorn_pack_yak: packYakVariants,
  mnt_udk_giant_glow_pack_beetle: glowBeetleVariants,
});

export const CARAVAN_MOUNT_BIOME_LINKS = Object.freeze({
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'mnt_des_caravan_dromedary_camel',
      role: 'caravan_pack_mount',
      cargoSlots: 4,
      convoySlot: 'pack_line',
      weight: 1.4,
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    }),
  ]),
  steppe_grassland: Object.freeze([
    Object.freeze({
      assetId: 'mnt_stp_armored_steppe_steed',
      role: 'caravan_escort_mount',
      cargoSlots: 2,
      convoySlot: 'outrider_escort',
      weight: 1.35,
      subBiomes: Object.freeze(['steppe_grassland', 'windscar_prairie']),
    }),
  ]),
  alpine_frost_ridge: Object.freeze([
    Object.freeze({
      assetId: 'mnt_alp_frosthorn_pack_yak',
      role: 'heavy_cargo_pack_beast',
      cargoSlots: 6,
      convoySlot: 'pack_line',
      weight: 1.4,
      subBiomes: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    }),
  ]),
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'mnt_udk_giant_glow_pack_beetle',
      role: 'lantern_cargo_pack_beast',
      cargoSlots: 6,
      convoySlot: 'guide_and_pack',
      weight: 1.45,
      subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_subterranean']),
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
  caravanMountBiomeLinks: CARAVAN_MOUNT_BIOME_LINKS,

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
