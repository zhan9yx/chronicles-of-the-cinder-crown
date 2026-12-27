/**
 * @file src/content/packs/fauna/ancient_runic_constructs_and_automatons/index.js
 * Pure zero-Three.js lazy aggregation pack for four BotW/Zonai-inspired ancient
 * runic constructs & clockwork automatons
 * (`pack_ancient_runic_constructs_and_automatons`, vs = 0.032m..0.034m):
 *   - `crt_auto_skyruin_starlight_sentinel` (`wildflower_meadow`, `neutral_astral_monastic_order`)
 *   - `crt_auto_sunspire_bronze_walker_turret` (`amber_canyon_badlands`, `neutral_clockwork_relic_expedition`)
 *   - `crt_auto_copperanvil_clockwork_forge_golem` (`terracotta_canyon`, `commonwealth_copperanvil`)
 *   - `crt_auto_silverwoods_mossstone_warden` (`whispering_forest`, `concord_emerald_bough`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as starlightSentinelEntry,
  VARIANT_MATRIX as starlightSentinelVariants,
} from './crt_auto_skyruin_starlight_sentinel.js';
import {
  ASSET_ENTRY as walkerTurretEntry,
  VARIANT_MATRIX as walkerTurretVariants,
} from './crt_auto_sunspire_bronze_walker_turret.js';
import {
  ASSET_ENTRY as forgeGolemEntry,
  VARIANT_MATRIX as forgeGolemVariants,
} from './crt_auto_copperanvil_clockwork_forge_golem.js';
import {
  ASSET_ENTRY as mossstoneWardenEntry,
  VARIANT_MATRIX as mossstoneWardenVariants,
} from './crt_auto_silverwoods_mossstone_warden.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PACK_POLITY_IDS,
} from './automatonRigKit.js';

export const PACK_ID = 'pack_ancient_runic_constructs_and_automatons';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS, PACK_POLITY_IDS };

export const ENTRIES = Object.freeze([
  starlightSentinelEntry,
  walkerTurretEntry,
  forgeGolemEntry,
  mossstoneWardenEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_auto_skyruin_starlight_sentinel: starlightSentinelVariants,
  crt_auto_sunspire_bronze_walker_turret: walkerTurretVariants,
  crt_auto_copperanvil_clockwork_forge_golem: forgeGolemVariants,
  crt_auto_silverwoods_mossstone_warden: mossstoneWardenVariants,
});

export const RUIN_CONSTRUCT_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_auto_skyruin_starlight_sentinel',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['wildflower_meadow', 'sky_ruin_plateau', 'astral_megalith_ring']),
      tier: 3,
      role: 'sky_ruin_starlight_sentinel',
      encounterGroup: 'ancient_runic_constructs_and_automatons',
      weight: 0.95,
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_auto_sunspire_bronze_walker_turret',
      polityId: 'neutral_clockwork_relic_expedition',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'desert_colonnade_ruins', 'sunspire_obelisk_plaza']),
      tier: 4,
      role: 'desert_walker_turret',
      encounterGroup: 'ancient_runic_constructs_and_automatons',
      weight: 0.9,
    }),
  ]),
  terracotta_canyon: Object.freeze([
    Object.freeze({
      assetId: 'crt_auto_copperanvil_clockwork_forge_golem',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['terracotta_canyon', 'copperanvil_deep_mines', 'red_mesa']),
      tier: 3,
      role: 'deep_mine_forge_golem',
      encounterGroup: 'ancient_runic_constructs_and_automatons',
      weight: 0.95,
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_auto_silverwoods_mossstone_warden',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'ancient_temple_grove']),
      tier: 3,
      role: 'forest_temple_warden',
      encounterGroup: 'ancient_runic_constructs_and_automatons',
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  ruinConstructLinks: RUIN_CONSTRUCT_LINKS,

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
