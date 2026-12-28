/**
 * @file src/content/packs/fauna/delve_wardens_and_sanctum_bosses/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated delve sanctum
 * warden bosses (`pack_delve_wardens_and_sanctum_bosses`, vs = 0.032m..0.036m):
 *   - `crt_dlv_drow_obsidian_arachne_sentinel` (`deepwell_underdark`, `drow_underdark_clans`, rarityTier 4)
 *   - `crt_dlv_cinder_ironhorn_minotaur_warden` (`volcanic_ashfall`, `cinder_abyss`, rarityTier 4)
 *   - `crt_dlv_sunken_bell_drowned_reliquary_knight` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`, rarityTier 4)
 *   - `crt_dlv_amber_jackal_tomb_warden` (`amber_canyon_badlands`, `sunspire_sultanate`, rarityTier 4)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as arachneEntry,
  VARIANT_MATRIX as arachneVariants,
} from './crt_dlv_drow_obsidian_arachne_sentinel.js';
import {
  ASSET_ENTRY as minotaurEntry,
  VARIANT_MATRIX as minotaurVariants,
} from './crt_dlv_cinder_ironhorn_minotaur_warden.js';
import {
  ASSET_ENTRY as reliquaryKnightEntry,
  VARIANT_MATRIX as reliquaryKnightVariants,
} from './crt_dlv_sunken_bell_drowned_reliquary_knight.js';
import {
  ASSET_ENTRY as jackalWardenEntry,
  VARIANT_MATRIX as jackalWardenVariants,
} from './crt_dlv_amber_jackal_tomb_warden.js';
import { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS } from './delveBossRigKit.js';

export const PACK_ID = 'pack_delve_wardens_and_sanctum_bosses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS };

export const ENTRIES = Object.freeze([
  arachneEntry,
  minotaurEntry,
  reliquaryKnightEntry,
  jackalWardenEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_dlv_drow_obsidian_arachne_sentinel: arachneVariants,
  crt_dlv_cinder_ironhorn_minotaur_warden: minotaurVariants,
  crt_dlv_sunken_bell_drowned_reliquary_knight: reliquaryKnightVariants,
  crt_dlv_amber_jackal_tomb_warden: jackalWardenVariants,
});

export const DELVE_SANCTUM_BOSS_LINKS = Object.freeze({
  crt_dlv_drow_obsidian_arachne_sentinel: Object.freeze({
    assetId: 'crt_dlv_drow_obsidian_arachne_sentinel',
    subBiome: 'deepwell_underdark',
    polity: 'drow_underdark_clans',
    belt: 'subterranean_deepwell',
    rarityTier: 4,
    delveTheme: 'drow_obsidian_sanctum',
    bossTier: 'sanctum_warden',
    subBiomes: Object.freeze(['deepwell_underdark', 'deepwell_underdark_spire', 'underdark_mycelium_cavern']),
  }),
  crt_dlv_cinder_ironhorn_minotaur_warden: Object.freeze({
    assetId: 'crt_dlv_cinder_ironhorn_minotaur_warden',
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'volcanic_frontier',
    rarityTier: 4,
    delveTheme: 'cinder_labyrinth_foundry',
    bossTier: 'sanctum_warden',
    subBiomes: Object.freeze(['volcanic_ashfall', 'caldera_rim', 'cinder_charred_thicket']),
  }),
  crt_dlv_sunken_bell_drowned_reliquary_knight: Object.freeze({
    assetId: 'crt_dlv_sunken_bell_drowned_reliquary_knight',
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_frontier',
    rarityTier: 4,
    delveTheme: 'sunken_bell_abbey_crypt',
    bossTier: 'sanctum_warden',
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'mist_marsh', 'greyharbor_quays', 'smuggler_coves']),
  }),
  crt_dlv_amber_jackal_tomb_warden: Object.freeze({
    assetId: 'crt_dlv_amber_jackal_tomb_warden',
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'arid_frontier',
    rarityTier: 4,
    delveTheme: 'sunspire_jackal_necropolis',
    bossTier: 'sanctum_warden',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_dunes', 'red_mesa', 'desert_colonnade_ruins']),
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
  delveSanctumBossLinks: DELVE_SANCTUM_BOSS_LINKS,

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
