/**
 * @file src/content/packs/fauna/underdark_and_frontier_denizens_npcs/index.js
 * Pure zero-Three.js lazy aggregation pack for six articulated subterranean,
 * mire, volcanic, and desert frontier denizen NPCs
 * (`pack_underdark_and_frontier_denizens_npcs`, vs = 0.024m..0.026m):
 *   - `npc_udk_drow_silk_weaver_matron` (`deepwell_underdark`, `drow_underdark_clans`, rarityTier 3)
 *   - `npc_udk_deepwell_runesmith_surveyor` (`deepwell_underdark`, `commonwealth_copperanvil`, rarityTier 3)
 *   - `npc_udk_fungal_myconid_herbalist` (`deepwell_underdark`, `deepwell_delvers`, rarityTier 3)
 *   - `npc_udk_mistfen_reed_apothecary` (`mistfen_willow_mire`, `rivervale_confederacy`, rarityTier 3)
 *   - `npc_udk_cinder_obsidian_smith` (`volcanic_ashfall`, `cinder_abyss`, rarityTier 4)
 *   - `npc_udk_sunspire_star_astronomer` (`amber_canyon_badlands`, `sunspire_sultanate`, rarityTier 3)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS } from './denizenRigKit.js';
import {
  DEEPWELL_SURVEYOR_ENTRY,
  DEEPWELL_SURVEYOR_VARIANTS,
  DROW_WEAVER_ENTRY,
  DROW_WEAVER_VARIANTS,
  MYCONID_HERBALIST_ENTRY,
  MYCONID_HERBALIST_VARIANTS,
} from './denizensA.js';
import {
  CINDER_SMITH_ENTRY,
  CINDER_SMITH_VARIANTS,
  MISTFEN_APOTHECARY_ENTRY,
  MISTFEN_APOTHECARY_VARIANTS,
  SUNSPIRE_ASTRONOMER_ENTRY,
  SUNSPIRE_ASTRONOMER_VARIANTS,
} from './denizensB.js';

export const PACK_ID = 'pack_underdark_and_frontier_denizens_npcs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS };

export const ENTRIES = Object.freeze([
  DROW_WEAVER_ENTRY,
  DEEPWELL_SURVEYOR_ENTRY,
  MYCONID_HERBALIST_ENTRY,
  MISTFEN_APOTHECARY_ENTRY,
  CINDER_SMITH_ENTRY,
  SUNSPIRE_ASTRONOMER_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  npc_udk_drow_silk_weaver_matron: DROW_WEAVER_VARIANTS,
  npc_udk_deepwell_runesmith_surveyor: DEEPWELL_SURVEYOR_VARIANTS,
  npc_udk_fungal_myconid_herbalist: MYCONID_HERBALIST_VARIANTS,
  npc_udk_mistfen_reed_apothecary: MISTFEN_APOTHECARY_VARIANTS,
  npc_udk_cinder_obsidian_smith: CINDER_SMITH_VARIANTS,
  npc_udk_sunspire_star_astronomer: SUNSPIRE_ASTRONOMER_VARIANTS,
});

export const UNDERDARK_FRONTIER_NPC_LINKS = Object.freeze({
  npc_udk_drow_silk_weaver_matron: Object.freeze({
    assetId: 'npc_udk_drow_silk_weaver_matron',
    subBiome: 'deepwell_underdark',
    polity: 'drow_underdark_clans',
    belt: 'underdark',
    rarityTier: 3,
    role: 'drow_silk_weaver_matron',
    settlementType: 'subterranean_enclave',
    friendlyFaction: true,
    subBiomes: Object.freeze(['deepwell_underdark', 'underdark_mycelium_cavern', 'drow_silk_enclaves', 'cavern_bazaars']),
  }),
  npc_udk_deepwell_runesmith_surveyor: Object.freeze({
    assetId: 'npc_udk_deepwell_runesmith_surveyor',
    subBiome: 'deepwell_underdark',
    polity: 'commonwealth_copperanvil',
    belt: 'underdark',
    rarityTier: 3,
    role: 'deepwell_runesmith_surveyor',
    settlementType: 'mining_outpost',
    friendlyFaction: true,
    subBiomes: Object.freeze(['deepwell_underdark', 'copperanvil_delves', 'underdark_mycelium_cavern', 'mining_galleries']),
  }),
  npc_udk_fungal_myconid_herbalist: Object.freeze({
    assetId: 'npc_udk_fungal_myconid_herbalist',
    subBiome: 'deepwell_underdark',
    polity: 'deepwell_delvers',
    belt: 'underdark',
    rarityTier: 3,
    role: 'fungal_myconid_herbalist',
    settlementType: 'fungal_grove',
    friendlyFaction: true,
    subBiomes: Object.freeze(['deepwell_underdark', 'underdark_mycelium_cavern', 'fungal_groves', 'spore_sanctuaries']),
  }),
  npc_udk_mistfen_reed_apothecary: Object.freeze({
    assetId: 'npc_udk_mistfen_reed_apothecary',
    subBiome: 'mistfen_willow_mire',
    polity: 'rivervale_confederacy',
    belt: 'wetland_frontier',
    rarityTier: 3,
    role: 'mistfen_reed_apothecary',
    settlementType: 'mire_stilt_hamlet',
    friendlyFaction: true,
    subBiomes: Object.freeze(['mistfen_willow_mire', 'willow_marshes', 'bog_shrines', 'apothecary_glades']),
  }),
  npc_udk_cinder_obsidian_smith: Object.freeze({
    assetId: 'npc_udk_cinder_obsidian_smith',
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'volcanic_frontier',
    rarityTier: 4,
    role: 'cinder_obsidian_smith',
    settlementType: 'forge_bastion',
    friendlyFaction: true,
    subBiomes: Object.freeze(['volcanic_ashfall', 'cinder_charred_thicket', 'obsidian_altar_camp', 'ash_wastes']),
  }),
  npc_udk_sunspire_star_astronomer: Object.freeze({
    assetId: 'npc_udk_sunspire_star_astronomer',
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'arid_frontier',
    rarityTier: 3,
    role: 'sunspire_star_astronomer',
    settlementType: 'oasis_observatory',
    friendlyFaction: true,
    subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_dunes', 'oasis_bazaars', 'observatory_mesas']),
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
  underdarkFrontierNpcLinks: UNDERDARK_FRONTIER_NPC_LINKS,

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
