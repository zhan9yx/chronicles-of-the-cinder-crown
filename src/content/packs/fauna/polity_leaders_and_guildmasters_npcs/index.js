/**
 * @file src/content/packs/fauna/polity_leaders_and_guildmasters_npcs/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated polity leaders
 * and grand guildmasters representing all six core polities
 * (`pack_polity_leaders_and_guildmasters_npcs`, vs = 0.024m..0.026m):
 *   - `npc_ldr_morningstar_paladin_commander` (`kingdom_morningstar`, `wildflower_meadow`)
 *   - `npc_ldr_ironthorn_march_marshal` (`marches_ironthorn`, `alpine_frost_ridge`)
 *   - `npc_ldr_copperanvil_runelord_thane` (`commonwealth_copperanvil`, `terracotta_canyon`)
 *   - `npc_ldr_silverwoods_archdruid_elder` (`concord_emerald_bough`, `whispering_forest`)
 *   - `npc_ldr_sunspire_grand_vizier` (`sunspire_sultanate`, `amber_canyon_badlands`)
 *   - `npc_ldr_greyharbor_high_admiral` (`kingdom_greyharbor_south`, `coastal_saltmarsh_harbor`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PACK_POLITY_IDS } from './leaderRigKit.js';
import {
  COPPERANVIL_THANE_ENTRY,
  COPPERANVIL_THANE_VARIANTS,
  IRONTHORN_MARSHAL_ENTRY,
  IRONTHORN_MARSHAL_VARIANTS,
  MORNINGSTAR_COMMANDER_ENTRY,
  MORNINGSTAR_COMMANDER_VARIANTS,
} from './leadersA.js';
import {
  GREYHARBOR_ADMIRAL_ENTRY,
  GREYHARBOR_ADMIRAL_VARIANTS,
  SILVERWOODS_ARCHDRUID_ENTRY,
  SILVERWOODS_ARCHDRUID_VARIANTS,
  SUNSPIRE_VIZIER_ENTRY,
  SUNSPIRE_VIZIER_VARIANTS,
} from './leadersB.js';

export const PACK_ID = 'pack_polity_leaders_and_guildmasters_npcs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS };

export const ENTRIES = Object.freeze([
  MORNINGSTAR_COMMANDER_ENTRY,
  IRONTHORN_MARSHAL_ENTRY,
  COPPERANVIL_THANE_ENTRY,
  SILVERWOODS_ARCHDRUID_ENTRY,
  SUNSPIRE_VIZIER_ENTRY,
  GREYHARBOR_ADMIRAL_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_ldr_morningstar_paladin_commander: MORNINGSTAR_COMMANDER_VARIANTS,
  npc_ldr_ironthorn_march_marshal: IRONTHORN_MARSHAL_VARIANTS,
  npc_ldr_copperanvil_runelord_thane: COPPERANVIL_THANE_VARIANTS,
  npc_ldr_silverwoods_archdruid_elder: SILVERWOODS_ARCHDRUID_VARIANTS,
  npc_ldr_sunspire_grand_vizier: SUNSPIRE_VIZIER_VARIANTS,
  npc_ldr_greyharbor_high_admiral: GREYHARBOR_ADMIRAL_VARIANTS,
});

export const POLITY_LEADER_ROLE_LINKS = Object.freeze({
  paladin_commander: Object.freeze([
    Object.freeze({
      assetId: 'npc_ldr_morningstar_paladin_commander',
      polityId: 'kingdom_morningstar',
      biomeId: 'wildflower_meadow',
      subBiomes: Object.freeze(['wildflower_meadow', 'citadel_bastions', 'royal_courts', 'golden_plains']),
      tier: 4,
      rarityTier: 4,
      role: 'morningstar_paladin_commander',
      guildGroup: 'morningstar_sovereign_court',
      friendlyFaction: true,
    }),
  ]),
  march_marshal: Object.freeze([
    Object.freeze({
      assetId: 'npc_ldr_ironthorn_march_marshal',
      polityId: 'marches_ironthorn',
      biomeId: 'alpine_frost_ridge',
      subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak', 'ironthorn_marches', 'citadel_bastions']),
      tier: 4,
      rarityTier: 4,
      role: 'ironthorn_march_marshal',
      guildGroup: 'ironthorn_war_council',
      friendlyFaction: true,
    }),
  ]),
  runelord_thane: Object.freeze([
    Object.freeze({
      assetId: 'npc_ldr_copperanvil_runelord_thane',
      polityId: 'commonwealth_copperanvil',
      biomeId: 'terracotta_canyon',
      subBiomes: Object.freeze(['terracotta_canyon', 'amber_canyon_badlands', 'copperanvil_delves', 'forge_halls']),
      tier: 4,
      rarityTier: 4,
      role: 'copperanvil_runelord_thane',
      guildGroup: 'copperanvil_runeforge_senate',
      friendlyFaction: true,
    }),
  ]),
  archdruid_elder: Object.freeze([
    Object.freeze({
      assetId: 'npc_ldr_silverwoods_archdruid_elder',
      polityId: 'concord_emerald_bough',
      biomeId: 'whispering_forest',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'emerald_canopy', 'ancient_groves']),
      tier: 4,
      rarityTier: 4,
      role: 'silverwoods_archdruid_elder',
      guildGroup: 'emerald_bough_circle',
      friendlyFaction: true,
    }),
  ]),
  grand_vizier: Object.freeze([
    Object.freeze({
      assetId: 'npc_ldr_sunspire_grand_vizier',
      polityId: 'sunspire_sultanate',
      biomeId: 'amber_canyon_badlands',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_dunes', 'royal_courts', 'oasis_bazaars']),
      tier: 4,
      rarityTier: 4,
      role: 'sunspire_grand_vizier',
      guildGroup: 'sunspire_divan',
      friendlyFaction: true,
    }),
  ]),
  high_admiral: Object.freeze([
    Object.freeze({
      assetId: 'npc_ldr_greyharbor_high_admiral',
      polityId: 'kingdom_greyharbor_south',
      biomeId: 'coastal_saltmarsh_harbor',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'harbor_quays', 'naval_citadels', 'saltmarsh_estuaries']),
      tier: 4,
      rarityTier: 4,
      role: 'greyharbor_high_admiral',
      guildGroup: 'greyharbor_admiralty',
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  polityLeaderRoleLinks: POLITY_LEADER_ROLE_LINKS,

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
