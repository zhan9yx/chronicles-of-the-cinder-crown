/**
 * @file src/content/packs/fauna/frontier_travelers_and_scouts_npcs/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated frontier road-
 * encounter travelers, scouts, harbor captains, and cavern delvers
 * representing all six wilderness and regional corridors
 * (`pack_frontier_travelers_and_scouts_npcs`, vs = 0.024m..0.026m):
 *   - `npc_frt_steppe_falconer_scout` (`neutral_steppe_nomad_khanate`, `steppe_windgrass_plateau`)
 *   - `npc_frt_greyharbor_fisher_captain` (`kingdom_greyharbor_south`, `coastal_saltmarsh_harbor`)
 *   - `npc_frt_alpine_mountaineer_guide` (`marches_ironthorn`, `alpine_frost_ridge`)
 *   - `npc_frt_deepwell_lantern_delver` (`commonwealth_copperanvil`, `underdark_mycelium_cavern`)
 *   - `npc_frt_cinder_ashwatcher_ranger` (`cinder_abyss_cult`, `cinder_charred_thicket`)
 *   - `npc_frt_sunspire_caravan_quartermaster` (`sunspire_sultanate`, `amber_canyon_badlands`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PACK_POLITY_IDS } from './frontierRigKit.js';
import {
  ALPINE_MOUNTAINEER_ENTRY,
  ALPINE_MOUNTAINEER_VARIANTS,
  FISHER_CAPTAIN_ENTRY,
  FISHER_CAPTAIN_VARIANTS,
  STEPPE_FALCONER_ENTRY,
  STEPPE_FALCONER_VARIANTS,
} from './travelersA.js';
import {
  ASH_WATCHER_ENTRY,
  ASH_WATCHER_VARIANTS,
  CARAVAN_QUARTERMASTER_ENTRY,
  CARAVAN_QUARTERMASTER_VARIANTS,
  LANTERN_DELVER_ENTRY,
  LANTERN_DELVER_VARIANTS,
} from './travelersB.js';

export const PACK_ID = 'pack_frontier_travelers_and_scouts_npcs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS };

export const ENTRIES = Object.freeze([
  STEPPE_FALCONER_ENTRY,
  FISHER_CAPTAIN_ENTRY,
  ALPINE_MOUNTAINEER_ENTRY,
  LANTERN_DELVER_ENTRY,
  ASH_WATCHER_ENTRY,
  CARAVAN_QUARTERMASTER_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_frt_steppe_falconer_scout: STEPPE_FALCONER_VARIANTS,
  npc_frt_greyharbor_fisher_captain: FISHER_CAPTAIN_VARIANTS,
  npc_frt_alpine_mountaineer_guide: ALPINE_MOUNTAINEER_VARIANTS,
  npc_frt_deepwell_lantern_delver: LANTERN_DELVER_VARIANTS,
  npc_frt_cinder_ashwatcher_ranger: ASH_WATCHER_VARIANTS,
  npc_frt_sunspire_caravan_quartermaster: CARAVAN_QUARTERMASTER_VARIANTS,
});

export const FRONTIER_TRAVELER_ROLE_LINKS = Object.freeze({
  falconer_scout: Object.freeze([
    Object.freeze({
      assetId: 'npc_frt_steppe_falconer_scout',
      polityId: 'neutral_steppe_nomad_khanate',
      biomeId: 'steppe_windgrass_plateau',
      subBiomes: Object.freeze(['steppe_windgrass_plateau', 'golden_plains', 'nomad_camp_trails', 'border_watchposts']),
      tier: 3,
      rarityTier: 3,
      role: 'steppe_falconer_scout',
      corridorGroup: 'steppe_outriders',
      friendlyFaction: true,
    }),
  ]),
  fisher_captain: Object.freeze([
    Object.freeze({
      assetId: 'npc_frt_greyharbor_fisher_captain',
      polityId: 'kingdom_greyharbor_south',
      biomeId: 'coastal_saltmarsh_harbor',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'greyharbor_quays', 'saltmarsh_piers', 'foggy_headlands']),
      tier: 3,
      rarityTier: 3,
      role: 'greyharbor_fisher_captain',
      corridorGroup: 'harbor_pilots',
      friendlyFaction: true,
    }),
  ]),
  mountaineer_guide: Object.freeze([
    Object.freeze({
      assetId: 'npc_frt_alpine_mountaineer_guide',
      polityId: 'marches_ironthorn',
      biomeId: 'alpine_frost_ridge',
      subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak', 'ironthorn_marches', 'high_pass_trails']),
      tier: 2,
      rarityTier: 2,
      role: 'alpine_mountaineer_guide',
      corridorGroup: 'highpass_guides',
      friendlyFaction: true,
    }),
  ]),
  lantern_delver: Object.freeze([
    Object.freeze({
      assetId: 'npc_frt_deepwell_lantern_delver',
      polityId: 'commonwealth_copperanvil',
      biomeId: 'underdark_mycelium_cavern',
      subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver', 'copperanvil_delves', 'survey_tunnels']),
      tier: 3,
      rarityTier: 3,
      role: 'deepwell_lantern_delver',
      corridorGroup: 'deepwell_surveyors',
      friendlyFaction: true,
    }),
  ]),
  ashwatcher_ranger: Object.freeze([
    Object.freeze({
      assetId: 'npc_frt_cinder_ashwatcher_ranger',
      polityId: 'cinder_abyss_cult',
      biomeId: 'cinder_charred_thicket',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp', 'ash_wastes', 'cinder_ridge_watch']),
      tier: 4,
      rarityTier: 4,
      role: 'cinder_ashwatcher_ranger',
      corridorGroup: 'cinder_watch',
      friendlyFaction: true,
    }),
  ]),
  caravan_quartermaster: Object.freeze([
    Object.freeze({
      assetId: 'npc_frt_sunspire_caravan_quartermaster',
      polityId: 'sunspire_sultanate',
      biomeId: 'amber_canyon_badlands',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_dunes', 'oasis_bazaars', 'caravan_roads']),
      tier: 3,
      rarityTier: 3,
      role: 'sunspire_caravan_quartermaster',
      corridorGroup: 'caravan_factors',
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
  frontierTravelerRoleLinks: FRONTIER_TRAVELER_ROLE_LINKS,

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
