/**
 * @file src/content/packs/fauna/legendary_world_bosses_and_titans/index.js
 * Pure zero-dependency lazy aggregation pack for four legendary overworld raid
 * world-boss titans (`pack_legendary_world_bosses_and_titans`):
 *   - `crt_boss_cinder_ashphoenix_sovereign` (`cinder_charred_thicket`, vs = 0.036m)
 *   - `crt_boss_frostpeak_aurora_wyrm` (`alpine_frost_ridge`, vs = 0.036m)
 *   - `crt_boss_silverwoods_worldroot_titan` (`whispering_forest`, vs = 0.036m)
 *   - `crt_boss_sunspire_solarprism_sphinx` (`amber_canyon_badlands`, vs = 0.035m)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as ashphoenixEntry,
  VARIANT_MATRIX as ashphoenixVariants,
} from './crt_boss_cinder_ashphoenix_sovereign.js';
import {
  ASSET_ENTRY as auroraWyrmEntry,
  VARIANT_MATRIX as auroraWyrmVariants,
} from './crt_boss_frostpeak_aurora_wyrm.js';
import {
  ASSET_ENTRY as worldrootTitanEntry,
  VARIANT_MATRIX as worldrootTitanVariants,
} from './crt_boss_silverwoods_worldroot_titan.js';
import {
  ASSET_ENTRY as solarSphinxEntry,
  VARIANT_MATRIX as solarSphinxVariants,
} from './crt_boss_sunspire_solarprism_sphinx.js';
import { NINE_CANONICAL_POLITY_IDS } from './worldBossRigKit.js';

export const PACK_ID = 'pack_legendary_world_bosses_and_titans';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  ashphoenixEntry,
  auroraWyrmEntry,
  worldrootTitanEntry,
  solarSphinxEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_boss_cinder_ashphoenix_sovereign: ashphoenixVariants,
  crt_boss_frostpeak_aurora_wyrm: auroraWyrmVariants,
  crt_boss_silverwoods_worldroot_titan: worldrootTitanVariants,
  crt_boss_sunspire_solarprism_sphinx: solarSphinxVariants,
});

export const WORLD_BOSS_BIOME_LINKS = Object.freeze({
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_boss_cinder_ashphoenix_sovereign',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands']),
      tier: 5,
      role: 'frontier_overworld_world_boss',
      encounterGroup: 'legendary_world_bosses',
      weight: 1.0,
    }),
  ]),
  alpine_frost_ridge: Object.freeze([
    Object.freeze({
      assetId: 'crt_boss_frostpeak_aurora_wyrm',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['alpine_frost_ridge', 'glacier_alpine_tundra']),
      tier: 5,
      role: 'frontier_overworld_world_boss',
      encounterGroup: 'legendary_world_bosses',
      weight: 1.0,
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_boss_silverwoods_worldroot_titan',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'fey_grove']),
      tier: 5,
      role: 'frontier_overworld_world_boss',
      encounterGroup: 'legendary_world_bosses',
      weight: 1.0,
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_boss_sunspire_solarprism_sphinx',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 5,
      role: 'frontier_overworld_world_boss',
      encounterGroup: 'legendary_world_bosses',
      weight: 1.0,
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
  worldBossBiomeLinks: WORLD_BOSS_BIOME_LINKS,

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
