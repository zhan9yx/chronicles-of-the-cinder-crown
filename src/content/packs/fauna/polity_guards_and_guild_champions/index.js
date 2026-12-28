/**
 * @file src/content/packs/fauna/polity_guards_and_guild_champions/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated friendly polity
 * guards, watchmen, and guild champions (`pack_polity_guards_and_guild_champions`,
 * vs = 0.024m..0.026m):
 *   - `npc_guard_morningstar_dawn_paladin` (`kingdom_morningstar`)
 *   - `npc_guard_copperanvil_bronze_ironbreaker` (`commonwealth_copperanvil`)
 *   - `npc_guard_silverwoods_emerald_warden` (`concord_emerald_bough`)
 *   - `npc_guard_greyharbor_admiralty_marine` (`kingdom_greyharbor_south`)
 *   - `npc_guard_ironthorn_frostcloak_watchman` (`marches_ironthorn`)
 *   - `npc_guard_steppe_khanate_banner_lancer` (`neutral_steppe_nomad_khanate`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { NINE_CANONICAL_POLITY_IDS } from './guardRigKit.js';
import {
  COPPERANVIL_ENTRY,
  COPPERANVIL_VARIANTS,
  MORNINGSTAR_ENTRY,
  MORNINGSTAR_VARIANTS,
  SILVERWOODS_ENTRY,
  SILVERWOODS_VARIANTS,
} from './guardsA.js';
import {
  GREYHARBOR_ENTRY,
  GREYHARBOR_VARIANTS,
  IRONTHORN_ENTRY,
  IRONTHORN_VARIANTS,
  STEPPE_ENTRY,
  STEPPE_VARIANTS,
} from './guardsB.js';

export const PACK_ID = 'pack_polity_guards_and_guild_champions';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  MORNINGSTAR_ENTRY,
  COPPERANVIL_ENTRY,
  SILVERWOODS_ENTRY,
  GREYHARBOR_ENTRY,
  IRONTHORN_ENTRY,
  STEPPE_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_guard_morningstar_dawn_paladin: MORNINGSTAR_VARIANTS,
  npc_guard_copperanvil_bronze_ironbreaker: COPPERANVIL_VARIANTS,
  npc_guard_silverwoods_emerald_warden: SILVERWOODS_VARIANTS,
  npc_guard_greyharbor_admiralty_marine: GREYHARBOR_VARIANTS,
  npc_guard_ironthorn_frostcloak_watchman: IRONTHORN_VARIANTS,
  npc_guard_steppe_khanate_banner_lancer: STEPPE_VARIANTS,
});

export const POLITY_GUARD_LINKS = Object.freeze({
  kingdom_morningstar: Object.freeze([
    Object.freeze({
      assetId: 'npc_guard_morningstar_dawn_paladin',
      biomeId: 'wildflower_meadow',
      subBiomes: Object.freeze(['wildflower_meadow', 'golden_plains', 'heartland_roads']),
      tier: 3,
      role: 'royal_paladin_guard',
      encounterGroup: 'polity_defenders',
      friendlyFaction: true,
    }),
  ]),
  commonwealth_copperanvil: Object.freeze([
    Object.freeze({
      assetId: 'npc_guard_copperanvil_bronze_ironbreaker',
      biomeId: 'terracotta_canyon',
      subBiomes: Object.freeze(['terracotta_canyon', 'red_mesa', 'copper_uplands']),
      tier: 3,
      role: 'dwarven_fortress_ironbreaker',
      encounterGroup: 'polity_defenders',
      friendlyFaction: true,
    }),
  ]),
  concord_emerald_bough: Object.freeze([
    Object.freeze({
      assetId: 'npc_guard_silverwoods_emerald_warden',
      biomeId: 'whispering_forest',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods']),
      tier: 3,
      role: 'elven_ranger_warden',
      encounterGroup: 'polity_defenders',
      friendlyFaction: true,
    }),
  ]),
  kingdom_greyharbor_south: Object.freeze([
    Object.freeze({
      assetId: 'npc_guard_greyharbor_admiralty_marine',
      biomeId: 'coastal_saltmarsh_harbor',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor', 'port_districts']),
      tier: 3,
      role: 'admiralty_harbor_marine',
      encounterGroup: 'polity_defenders',
      friendlyFaction: true,
    }),
  ]),
  marches_ironthorn: Object.freeze([
    Object.freeze({
      assetId: 'npc_guard_ironthorn_frostcloak_watchman',
      biomeId: 'alpine_snowpeak',
      subBiomes: Object.freeze(['alpine_snowpeak', 'alpine_frost_ridge', 'frozen_pass']),
      tier: 3,
      role: 'mountain_pass_watchman',
      encounterGroup: 'polity_defenders',
      friendlyFaction: true,
    }),
  ]),
  neutral_steppe_nomad_khanate: Object.freeze([
    Object.freeze({
      assetId: 'npc_guard_steppe_khanate_banner_lancer',
      biomeId: 'steppe_grassland',
      subBiomes: Object.freeze(['steppe_grassland', 'highland_steppe', 'caravan_roads']),
      tier: 3,
      role: 'khanate_banner_lancer',
      encounterGroup: 'polity_defenders',
      friendlyFaction: true,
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
  polityGuardLinks: POLITY_GUARD_LINKS,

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
