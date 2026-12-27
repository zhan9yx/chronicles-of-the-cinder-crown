/**
 * @file src/content/packs/fauna/elemental_and_arcane_biome_foes/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated mid-tier
 * elemental and arcane open-world combat foes
 * (`pack_elemental_and_arcane_biome_foes`, vs = 0.024m..0.032m):
 *   - `crt_foe_amber_sand_golem_stalker` (`amber_canyon_badlands`, `sunspire_sultanate`, rarityTier 3)
 *   - `crt_foe_alpine_rime_wraith_stalker` (`alpine_frost_ridge`, `marches_ironthorn`, rarityTier 3)
 *   - `crt_foe_cinder_magma_imp_pyromancer` (`volcanic_ashfall`, `cinder_abyss`, rarityTier 2)
 *   - `crt_foe_silverwoods_thorn_spriggan_lurker` (`whispering_forest`, `concord_emerald_bough`, rarityTier 2)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as sandGolemEntry,
  VARIANT_MATRIX as sandGolemVariants,
} from './crt_foe_amber_sand_golem_stalker.js';
import {
  ASSET_ENTRY as rimeWraithEntry,
  VARIANT_MATRIX as rimeWraithVariants,
} from './crt_foe_alpine_rime_wraith_stalker.js';
import {
  ASSET_ENTRY as magmaImpEntry,
  VARIANT_MATRIX as magmaImpVariants,
} from './crt_foe_cinder_magma_imp_pyromancer.js';
import {
  ASSET_ENTRY as thornSprigganEntry,
  VARIANT_MATRIX as thornSprigganVariants,
} from './crt_foe_silverwoods_thorn_spriggan_lurker.js';
import { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS } from './elementalFoeRigKit.js';

export const PACK_ID = 'pack_elemental_and_arcane_biome_foes';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { PACK_POLITY_IDS, PACK_SUB_BIOME_IDS };

export const ENTRIES = Object.freeze([
  sandGolemEntry,
  rimeWraithEntry,
  magmaImpEntry,
  thornSprigganEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_foe_amber_sand_golem_stalker: sandGolemVariants,
  crt_foe_alpine_rime_wraith_stalker: rimeWraithVariants,
  crt_foe_cinder_magma_imp_pyromancer: magmaImpVariants,
  crt_foe_silverwoods_thorn_spriggan_lurker: thornSprigganVariants,
});

export const ELEMENTAL_FOE_BIOME_LINKS = Object.freeze({
  crt_foe_amber_sand_golem_stalker: Object.freeze({
    assetId: 'crt_foe_amber_sand_golem_stalker',
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'arid_frontier',
    rarityTier: 3,
    elementalAffinity: 'earth_solar',
    encounterTier: 'mid_elite',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'sunspire_dunes', 'red_mesa', 'desert_colonnade_ruins']),
  }),
  crt_foe_alpine_rime_wraith_stalker: Object.freeze({
    assetId: 'crt_foe_alpine_rime_wraith_stalker',
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'alpine_highland',
    rarityTier: 3,
    elementalAffinity: 'frost_arcane',
    encounterTier: 'mid_elite',
    subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak', 'frozen_pass', 'glacier_crevasse']),
  }),
  crt_foe_cinder_magma_imp_pyromancer: Object.freeze({
    assetId: 'crt_foe_cinder_magma_imp_pyromancer',
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'volcanic_frontier',
    rarityTier: 2,
    elementalAffinity: 'fire_pyromancy',
    encounterTier: 'mid_skirmisher',
    subBiomes: Object.freeze(['volcanic_ashfall', 'cinder_charred_thicket', 'caldera_rim', 'obsidian_altar_camp']),
  }),
  crt_foe_silverwoods_thorn_spriggan_lurker: Object.freeze({
    assetId: 'crt_foe_silverwoods_thorn_spriggan_lurker',
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'temperate_frontier',
    rarityTier: 2,
    elementalAffinity: 'nature_thorn',
    encounterTier: 'mid_skirmisher',
    subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'ancient_temple_grove', 'eastmere_woods']),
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
  elementalFoeBiomeLinks: ELEMENTAL_FOE_BIOME_LINKS,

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
