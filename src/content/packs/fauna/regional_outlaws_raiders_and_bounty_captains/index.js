/**
 * @file src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated regional outlaw
 * captains, raiders, and bounty-target NPCs spanning all six frontier biomes
 * (`pack_regional_outlaws_raiders_and_bounty_captains`, vs = 0.024m..0.026m):
 *   - `npc_out_meadow_highwayman_captain` (`wildflower_meadow`, `kingdom_morningstar`, rarityTier 3)
 *   - `npc_out_alpine_frost_reaver_raider` (`alpine_frost_ridge`, `marches_ironthorn`, rarityTier 3)
 *   - `npc_out_sunspire_dune_corsair_scourge` (`amber_canyon_badlands`, `sunspire_sultanate`, rarityTier 3)
 *   - `npc_out_greyharbor_blacksail_quartermaster` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`, rarityTier 3)
 *   - `npc_out_silverwoods_poacher_stalker` (`whispering_forest`, `concord_emerald_bough`, rarityTier 2)
 *   - `npc_out_cinder_ash_marauder_pyro` (`volcanic_ashfall`, `cinder_abyss`, rarityTier 4)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS } from './outlawRigKit.js';
import {
  DUNE_CORSAIR_ENTRY,
  DUNE_CORSAIR_VARIANTS,
  FROST_REAVER_ENTRY,
  FROST_REAVER_VARIANTS,
  HIGHWAYMAN_CAPTAIN_ENTRY,
  HIGHWAYMAN_CAPTAIN_VARIANTS,
} from './outlawsA.js';
import {
  BLACKSAIL_QUARTERMASTER_ENTRY,
  BLACKSAIL_QUARTERMASTER_VARIANTS,
  CINDER_MARAUDER_ENTRY,
  CINDER_MARAUDER_VARIANTS,
  POACHER_STALKER_ENTRY,
  POACHER_STALKER_VARIANTS,
} from './outlawsB.js';

export const PACK_ID = 'pack_regional_outlaws_raiders_and_bounty_captains';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS };

export const ENTRIES = Object.freeze([
  HIGHWAYMAN_CAPTAIN_ENTRY,
  FROST_REAVER_ENTRY,
  DUNE_CORSAIR_ENTRY,
  BLACKSAIL_QUARTERMASTER_ENTRY,
  POACHER_STALKER_ENTRY,
  CINDER_MARAUDER_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_out_meadow_highwayman_captain: HIGHWAYMAN_CAPTAIN_VARIANTS,
  npc_out_alpine_frost_reaver_raider: FROST_REAVER_VARIANTS,
  npc_out_sunspire_dune_corsair_scourge: DUNE_CORSAIR_VARIANTS,
  npc_out_greyharbor_blacksail_quartermaster: BLACKSAIL_QUARTERMASTER_VARIANTS,
  npc_out_silverwoods_poacher_stalker: POACHER_STALKER_VARIANTS,
  npc_out_cinder_ash_marauder_pyro: CINDER_MARAUDER_VARIANTS,
});

export const OUTLAW_BOUNTY_CAPTAIN_LINKS = Object.freeze({
  npc_out_meadow_highwayman_captain: Object.freeze({
    assetId: 'npc_out_meadow_highwayman_captain',
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'temperate_heartland',
    rarityTier: 3,
    bountyArchetype: 'duelist_brigand_captain',
    campRole: 'roadside_toll_commander',
    friendlyFaction: false,
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'bandit_ruined_watchpost', 'highland_steppe']),
  }),
  npc_out_alpine_frost_reaver_raider: Object.freeze({
    assetId: 'npc_out_alpine_frost_reaver_raider',
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'alpine_highland',
    rarityTier: 3,
    bountyArchetype: 'mountain_reaver_raider',
    campRole: 'pass_barricade_enforcer',
    friendlyFaction: false,
    subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak', 'snow_divide', 'ironthorn_marches']),
  }),
  npc_out_sunspire_dune_corsair_scourge: Object.freeze({
    assetId: 'npc_out_sunspire_dune_corsair_scourge',
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'arid_frontier',
    rarityTier: 3,
    bountyArchetype: 'desert_corsair_prince',
    campRole: 'canyon_ambush_chieftain',
    friendlyFaction: false,
    subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa', 'sunspire_dunes', 'caravan_roads']),
  }),
  npc_out_greyharbor_blacksail_quartermaster: Object.freeze({
    assetId: 'npc_out_greyharbor_blacksail_quartermaster',
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_frontier',
    rarityTier: 3,
    bountyArchetype: 'corsair_quartermaster',
    campRole: 'smuggler_dock_enforcer',
    friendlyFaction: false,
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'mist_marsh', 'greyharbor_quays', 'smuggler_coves']),
  }),
  npc_out_silverwoods_poacher_stalker: Object.freeze({
    assetId: 'npc_out_silverwoods_poacher_stalker',
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'temperate_frontier',
    rarityTier: 2,
    bountyArchetype: 'woodland_poacher_tracker',
    campRole: 'forest_snare_lookout',
    friendlyFaction: false,
    subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods', 'goblin_watchtower_camp']),
  }),
  npc_out_cinder_ash_marauder_pyro: Object.freeze({
    assetId: 'npc_out_cinder_ash_marauder_pyro',
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'volcanic_frontier',
    rarityTier: 4,
    bountyArchetype: 'volcanic_marauder_champion',
    campRole: 'cinder_raid_warlord',
    friendlyFaction: false,
    subBiomes: Object.freeze(['volcanic_ashfall', 'cinder_charred_thicket', 'obsidian_altar_camp', 'ash_wastes']),
  }),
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
  subBiomeIds: PACK_SUB_BIOME_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  outlawBountyCaptainLinks: OUTLAW_BOUNTY_CAPTAIN_LINKS,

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
