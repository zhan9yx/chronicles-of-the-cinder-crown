/**
 * @file src/content/packs/fauna/town_artisans_and_merchants_npcs/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated friendly
 * living-town artisan, merchant, scholar, and bard NPCs
 * (`pack_town_artisans_and_merchants_npcs`, vs = 0.024m..0.026m):
 *   - `npc_town_master_blacksmith` (`kingdom_morningstar`, `blacksmith`)
 *   - `npc_town_tavern_innkeeper` (`kingdom_morningstar`, `innkeeper`)
 *   - `npc_town_silver_spire_archmage` (`silver_spire_academy`, `archmage`)
 *   - `npc_town_traveling_spice_merchant` (`neutral_steppe_nomad_khanate`, `merchant`)
 *   - `npc_town_emeraldbough_herbalist` (`concord_emerald_bough`, `herbalist`)
 *   - `npc_town_wandering_troubadour_bard` (`kingdom_morningstar`, `bard`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PACK_POLITY_IDS } from './npcRigKit.js';
import {
  ARCHMAGE_ENTRY,
  ARCHMAGE_VARIANTS,
  BLACKSMITH_ENTRY,
  BLACKSMITH_VARIANTS,
  INNKEEPER_ENTRY,
  INNKEEPER_VARIANTS,
} from './npcsA.js';
import {
  BARD_ENTRY,
  BARD_VARIANTS,
  HERBALIST_ENTRY,
  HERBALIST_VARIANTS,
  MERCHANT_ENTRY,
  MERCHANT_VARIANTS,
} from './npcsB.js';

export const PACK_ID = 'pack_town_artisans_and_merchants_npcs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS };

export const ENTRIES = Object.freeze([
  BLACKSMITH_ENTRY,
  INNKEEPER_ENTRY,
  ARCHMAGE_ENTRY,
  MERCHANT_ENTRY,
  HERBALIST_ENTRY,
  BARD_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_town_master_blacksmith: BLACKSMITH_VARIANTS,
  npc_town_tavern_innkeeper: INNKEEPER_VARIANTS,
  npc_town_silver_spire_archmage: ARCHMAGE_VARIANTS,
  npc_town_traveling_spice_merchant: MERCHANT_VARIANTS,
  npc_town_emeraldbough_herbalist: HERBALIST_VARIANTS,
  npc_town_wandering_troubadour_bard: BARD_VARIANTS,
});

export const TOWN_NPC_PROFESSION_LINKS = Object.freeze({
  blacksmith: Object.freeze([
    Object.freeze({
      assetId: 'npc_town_master_blacksmith',
      polityId: 'kingdom_morningstar',
      biomeId: 'wildflower_meadow',
      subBiomes: Object.freeze(['wildflower_meadow', 'golden_plains', 'heartland_roads', 'town_districts']),
      tier: 2,
      role: 'master_blacksmith',
      districtGroup: 'artisan_forge_quarter',
      friendlyFaction: true,
    }),
  ]),
  innkeeper: Object.freeze([
    Object.freeze({
      assetId: 'npc_town_tavern_innkeeper',
      polityId: 'kingdom_morningstar',
      biomeId: 'wildflower_meadow',
      subBiomes: Object.freeze(['wildflower_meadow', 'golden_plains', 'heartland_roads', 'town_districts']),
      tier: 1,
      role: 'tavern_innkeeper',
      districtGroup: 'tavern_and_hearth',
      friendlyFaction: true,
    }),
  ]),
  archmage: Object.freeze([
    Object.freeze({
      assetId: 'npc_town_silver_spire_archmage',
      polityId: 'silver_spire_academy',
      biomeId: 'alpine_snowpeak',
      subBiomes: Object.freeze(['alpine_snowpeak', 'whispering_forest', 'town_districts', 'arcane_academy']),
      tier: 3,
      role: 'academy_archmage',
      districtGroup: 'arcane_academy_sanctum',
      friendlyFaction: true,
    }),
  ]),
  merchant: Object.freeze([
    Object.freeze({
      assetId: 'npc_town_traveling_spice_merchant',
      polityId: 'neutral_steppe_nomad_khanate',
      biomeId: 'steppe_grassland',
      subBiomes: Object.freeze(['steppe_grassland', 'caravan_roads', 'market_plaza', 'town_districts']),
      tier: 2,
      role: 'spice_merchant',
      districtGroup: 'bazaar_and_caravan_gate',
      friendlyFaction: true,
    }),
  ]),
  herbalist: Object.freeze([
    Object.freeze({
      assetId: 'npc_town_emeraldbough_herbalist',
      polityId: 'concord_emerald_bough',
      biomeId: 'whispering_forest',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'botanical_quarter', 'town_districts']),
      tier: 2,
      role: 'town_herbalist',
      districtGroup: 'apothecary_garden',
      friendlyFaction: true,
    }),
  ]),
  bard: Object.freeze([
    Object.freeze({
      assetId: 'npc_town_wandering_troubadour_bard',
      polityId: 'kingdom_morningstar',
      biomeId: 'wildflower_meadow',
      subBiomes: Object.freeze(['wildflower_meadow', 'golden_plains', 'tavern_districts', 'town_districts']),
      tier: 2,
      role: 'troubadour_bard',
      districtGroup: 'market_square_and_tavern',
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
  townNpcProfessionLinks: TOWN_NPC_PROFESSION_LINKS,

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
