/**
 * @file src/content/packs/fauna/armored_war_mounts_and_steeds/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated faction armored
 * war-mounts and cultural battle-steeds (`pack_armored_war_mounts_and_steeds`,
 * vs = 0.03m, each exposing a bone-aligned `saddleSocket`):
 *   - `crt_morningstar_barded_destrier_warhorse` (`wildflower_meadow`, `kingdom_morningstar`)
 *   - `crt_copperanvil_armored_war_boar` (`terracotta_canyon`, `commonwealth_copperanvil`)
 *   - `crt_silverwoods_armored_royal_elk_steed` (`whispering_forest`, `concord_emerald_bough`)
 *   - `crt_desert_armored_dune_camel_charger` (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as destrierEntry,
  VARIANT_MATRIX as destrierVariants,
} from './crt_morningstar_barded_destrier_warhorse.js';
import {
  ASSET_ENTRY as warBoarEntry,
  VARIANT_MATRIX as warBoarVariants,
} from './crt_copperanvil_armored_war_boar.js';
import {
  ASSET_ENTRY as royalElkEntry,
  VARIANT_MATRIX as royalElkVariants,
} from './crt_silverwoods_armored_royal_elk_steed.js';
import {
  ASSET_ENTRY as duneCamelEntry,
  VARIANT_MATRIX as duneCamelVariants,
} from './crt_desert_armored_dune_camel_charger.js';
import { NINE_CANONICAL_POLITY_IDS } from './warMountsRigKit.js';

export const PACK_ID = 'pack_armored_war_mounts_and_steeds';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  destrierEntry,
  warBoarEntry,
  royalElkEntry,
  duneCamelEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_morningstar_barded_destrier_warhorse: destrierVariants,
  crt_copperanvil_armored_war_boar: warBoarVariants,
  crt_silverwoods_armored_royal_elk_steed: royalElkVariants,
  crt_desert_armored_dune_camel_charger: duneCamelVariants,
});

export const WAR_MOUNT_BIOME_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_morningstar_barded_destrier_warhorse',
      polityId: 'kingdom_morningstar',
      role: 'faction_war_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.35,
      subBiomes: Object.freeze(['wildflower_meadow', 'morningstar_capital_plains']),
    }),
  ]),
  terracotta_canyon: Object.freeze([
    Object.freeze({
      assetId: 'crt_copperanvil_armored_war_boar',
      polityId: 'commonwealth_copperanvil',
      role: 'faction_war_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.35,
      subBiomes: Object.freeze(['terracotta_canyon', 'amber_canyon_badlands']),
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_silverwoods_armored_royal_elk_steed',
      polityId: 'concord_emerald_bough',
      role: 'faction_royal_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.3,
      subBiomes: Object.freeze(['whispering_forest', 'ancient_silverwood_glade']),
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_desert_armored_dune_camel_charger',
      polityId: 'neutral_steppe_nomad_khanate',
      role: 'caravan_war_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.3,
      subBiomes: Object.freeze(['amber_canyon_badlands', 'desert_oasis']),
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
  warMountBiomeLinks: WAR_MOUNT_BIOME_LINKS,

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
