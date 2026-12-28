/**
 * @file src/content/packs/fauna/mythic_mounts_and_celestial_steeds/index.js
 * Pure zero-Three.js lazy aggregation pack for four legendary endgame riding
 * mounts and celestial steeds (`pack_mythic_mounts_and_celestial_steeds`,
 * each exposing a calibrated bone-aligned `saddleSocket` and `discoveryMeta.rarityTier = 4`):
 *   - `crt_mount_silverwoods_starlight_unicorn` (`whispering_forest`, `concord_emerald_bough`)
 *   - `crt_mount_cinder_ashmane_nightmare` (`cinder_charred_thicket`, `cinder_crown_cult`)
 *   - `crt_mount_alpine_glacier_antler_moose` (`alpine_frost_ridge`, `marches_ironthorn`)
 *   - `crt_mount_sunspire_gilded_sandstrider` (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as unicornEntry,
  VARIANT_MATRIX as unicornVariants,
} from './crt_mount_silverwoods_starlight_unicorn.js';
import {
  ASSET_ENTRY as nightmareEntry,
  VARIANT_MATRIX as nightmareVariants,
} from './crt_mount_cinder_ashmane_nightmare.js';
import {
  ASSET_ENTRY as mooseEntry,
  VARIANT_MATRIX as mooseVariants,
} from './crt_mount_alpine_glacier_antler_moose.js';
import {
  ASSET_ENTRY as sandstriderEntry,
  VARIANT_MATRIX as sandstriderVariants,
} from './crt_mount_sunspire_gilded_sandstrider.js';
import { MYTHIC_MOUNT_POLITY_IDS } from './mythicMountsRigKit.js';

export const PACK_ID = 'pack_mythic_mounts_and_celestial_steeds';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { MYTHIC_MOUNT_POLITY_IDS };

export const ENTRIES = Object.freeze([
  unicornEntry,
  nightmareEntry,
  mooseEntry,
  sandstriderEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_mount_silverwoods_starlight_unicorn: unicornVariants,
  crt_mount_cinder_ashmane_nightmare: nightmareVariants,
  crt_mount_alpine_glacier_antler_moose: mooseVariants,
  crt_mount_sunspire_gilded_sandstrider: sandstriderVariants,
});

export const MYTHIC_MOUNT_BIOME_LINKS = Object.freeze({
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_mount_silverwoods_starlight_unicorn',
      polityId: 'concord_emerald_bough',
      role: 'legendary_celestial_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 0.45,
      subBiomes: Object.freeze(['whispering_forest', 'ancient_silverwood_glade']),
    }),
  ]),
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_mount_cinder_ashmane_nightmare',
      polityId: 'cinder_crown_cult',
      role: 'legendary_war_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 0.45,
      subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
    }),
  ]),
  alpine_frost_ridge: Object.freeze([
    Object.freeze({
      assetId: 'crt_mount_alpine_glacier_antler_moose',
      polityId: 'marches_ironthorn',
      role: 'legendary_highland_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 0.45,
      subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak', 'ironthorn_marches']),
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_mount_sunspire_gilded_sandstrider',
      polityId: 'neutral_steppe_nomad_khanate',
      role: 'legendary_desert_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 0.45,
      subBiomes: Object.freeze(['amber_canyon_badlands', 'desert_oasis', 'sunspire_dune_sea']),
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
  polityIds: MYTHIC_MOUNT_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  mythicMountBiomeLinks: MYTHIC_MOUNT_BIOME_LINKS,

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
