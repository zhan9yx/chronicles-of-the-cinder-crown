/**
 * @file src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated subterranean,
 * canyon, mire, and volcanic exotic riding mounts
 * (`pack_deepwell_and_frontier_exotic_mounts`):
 *   - `mnt_drow_cavern_silkloper_strider` (`deepwell_underdark`, `drow_underdark_clans`)
 *   - `mnt_copperanvil_armored_battle_ram` (`terracotta_canyon`, `commonwealth_copperanvil`)
 *   - `mnt_mistfen_giant_toad_hopper_mount` (`mistfen_willow_mire`, `rivervale_confederacy`)
 *   - `mnt_cinder_obsidian_salamander_charger` (`volcanic_ashfall`, `cinder_abyss`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as silkloperEntry,
  VARIANT_MATRIX as silkloperVariants,
} from './mnt_drow_cavern_silkloper_strider.js';
import {
  ASSET_ENTRY as battleRamEntry,
  VARIANT_MATRIX as battleRamVariants,
} from './mnt_copperanvil_armored_battle_ram.js';
import {
  ASSET_ENTRY as giantToadEntry,
  VARIANT_MATRIX as giantToadVariants,
} from './mnt_mistfen_giant_toad_hopper_mount.js';
import {
  ASSET_ENTRY as salamanderEntry,
  VARIANT_MATRIX as salamanderVariants,
} from './mnt_cinder_obsidian_salamander_charger.js';
import { FRONTIER_MOUNT_POLITY_IDS } from './frontierMountsRigKit.js';

export const PACK_ID = 'pack_deepwell_and_frontier_exotic_mounts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { FRONTIER_MOUNT_POLITY_IDS };

export const ENTRIES = Object.freeze([
  silkloperEntry,
  battleRamEntry,
  giantToadEntry,
  salamanderEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  mnt_drow_cavern_silkloper_strider: silkloperVariants,
  mnt_copperanvil_armored_battle_ram: battleRamVariants,
  mnt_mistfen_giant_toad_hopper_mount: giantToadVariants,
  mnt_cinder_obsidian_salamander_charger: salamanderVariants,
});

export const FRONTIER_MOUNT_LINKS = Object.freeze({
  mnt_drow_cavern_silkloper_strider: silkloperEntry.mountLink,
  mnt_copperanvil_armored_battle_ram: battleRamEntry.mountLink,
  mnt_mistfen_giant_toad_hopper_mount: giantToadEntry.mountLink,
  mnt_cinder_obsidian_salamander_charger: salamanderEntry.mountLink,
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  polityIds: FRONTIER_MOUNT_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  frontierMountLinks: FRONTIER_MOUNT_LINKS,
  lazyLoadable: true,
  entries: ENTRIES,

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
