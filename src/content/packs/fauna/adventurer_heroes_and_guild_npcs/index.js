/**
 * @file src/content/packs/fauna/adventurer_heroes_and_guild_npcs/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated adventurer,
 * companion, and guild specialist hero NPCs representing all six regions
 * (`pack_adventurer_heroes_and_guild_npcs`, vs = 0.024m..0.026m):
 *   - `npc_adv_dawn_paladin_errant` (`kingdom_morningstar`, `wildflower_meadow`)
 *   - `npc_adv_silverwoods_elven_ranger` (`concord_emerald_bough`, `whispering_forest`)
 *   - `npc_adv_copperanvil_dwarven_runesmith` (`commonwealth_copperanvil`, `amber_canyon_badlands`)
 *   - `npc_adv_sunspire_desert_alchemist` (`sunspire_sultanate`, `amber_canyon_badlands`)
 *   - `npc_adv_mistfen_mire_apothecary` (`neutral_mistfen_apothecary_coven`, `mistfen_willow_mire`)
 *   - `npc_adv_ironthorn_frontier_beast_hunter` (`marches_ironthorn`, `alpine_snowpeak`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PACK_POLITY_IDS } from './heroRigKit.js';
import {
  DAWN_PALADIN_ENTRY,
  DAWN_PALADIN_VARIANTS,
  DWARVEN_RUNESMITH_ENTRY,
  DWARVEN_RUNESMITH_VARIANTS,
  ELVEN_RANGER_ENTRY,
  ELVEN_RANGER_VARIANTS,
} from './heroesA.js';
import {
  BEAST_HUNTER_ENTRY,
  BEAST_HUNTER_VARIANTS,
  DESERT_ALCHEMIST_ENTRY,
  DESERT_ALCHEMIST_VARIANTS,
  MIRE_APOTHECARY_ENTRY,
  MIRE_APOTHECARY_VARIANTS,
} from './heroesB.js';

export const PACK_ID = 'pack_adventurer_heroes_and_guild_npcs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS };

export const ENTRIES = Object.freeze([
  DAWN_PALADIN_ENTRY,
  ELVEN_RANGER_ENTRY,
  DWARVEN_RUNESMITH_ENTRY,
  DESERT_ALCHEMIST_ENTRY,
  MIRE_APOTHECARY_ENTRY,
  BEAST_HUNTER_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_adv_dawn_paladin_errant: DAWN_PALADIN_VARIANTS,
  npc_adv_silverwoods_elven_ranger: ELVEN_RANGER_VARIANTS,
  npc_adv_copperanvil_dwarven_runesmith: DWARVEN_RUNESMITH_VARIANTS,
  npc_adv_sunspire_desert_alchemist: DESERT_ALCHEMIST_VARIANTS,
  npc_adv_mistfen_mire_apothecary: MIRE_APOTHECARY_VARIANTS,
  npc_adv_ironthorn_frontier_beast_hunter: BEAST_HUNTER_VARIANTS,
});

export const ADVENTURER_HERO_ROLE_LINKS = Object.freeze({
  paladin: Object.freeze([
    Object.freeze({
      assetId: 'npc_adv_dawn_paladin_errant',
      polityId: 'kingdom_morningstar',
      biomeId: 'wildflower_meadow',
      subBiomes: Object.freeze(['wildflower_meadow', 'golden_plains', 'heartland_roads', 'citadel_bastions']),
      tier: 4,
      role: 'dawn_paladin_errant',
      guildGroup: 'vanguard_order',
      friendlyFaction: true,
    }),
  ]),
  ranger: Object.freeze([
    Object.freeze({
      assetId: 'npc_adv_silverwoods_elven_ranger',
      polityId: 'concord_emerald_bough',
      biomeId: 'whispering_forest',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'emerald_canopy', 'border_trails']),
      tier: 3,
      role: 'silverwoods_elven_ranger',
      guildGroup: 'pathfinder_conclave',
      friendlyFaction: true,
    }),
  ]),
  runesmith: Object.freeze([
    Object.freeze({
      assetId: 'npc_adv_copperanvil_dwarven_runesmith',
      polityId: 'commonwealth_copperanvil',
      biomeId: 'amber_canyon_badlands',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'copperanvil_delves', 'forge_halls', 'mountain_roads']),
      tier: 4,
      role: 'copperanvil_dwarven_runesmith',
      guildGroup: 'runeforge_guild',
      friendlyFaction: true,
    }),
  ]),
  alchemist: Object.freeze([
    Object.freeze({
      assetId: 'npc_adv_sunspire_desert_alchemist',
      polityId: 'sunspire_sultanate',
      biomeId: 'amber_canyon_badlands',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_dunes', 'oasis_bazaars', 'caravan_roads']),
      tier: 3,
      role: 'sunspire_desert_alchemist',
      guildGroup: 'alchemical_caravan',
      friendlyFaction: true,
    }),
  ]),
  apothecary: Object.freeze([
    Object.freeze({
      assetId: 'npc_adv_mistfen_mire_apothecary',
      polityId: 'neutral_mistfen_apothecary_coven',
      biomeId: 'mistfen_willow_mire',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'willow_marshes', 'bog_shrines', 'apothecary_glades']),
      tier: 3,
      role: 'mistfen_mire_apothecary',
      guildGroup: 'mire_apothecary_coven',
      friendlyFaction: true,
    }),
  ]),
  beast_hunter: Object.freeze([
    Object.freeze({
      assetId: 'npc_adv_ironthorn_frontier_beast_hunter',
      polityId: 'marches_ironthorn',
      biomeId: 'alpine_snowpeak',
      subBiomes: Object.freeze(['alpine_snowpeak', 'ironthorn_marches', 'frost_pines', 'frontier_outposts']),
      tier: 4,
      role: 'ironthorn_frontier_beast_hunter',
      guildGroup: 'frontier_hunters',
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
  adventurerHeroRoleLinks: ADVENTURER_HERO_ROLE_LINKS,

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
