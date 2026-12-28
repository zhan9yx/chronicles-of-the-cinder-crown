/**
 * @file src/content/packs/fauna/wilderness_megafauna_expansion/index.js
 * Pure JS zero-Three.js Iconic Open-World Wilderness Megafauna & Exotic Roamers Pack
 * (`pack_wilderness_megafauna_expansion`).
 *
 * Four majestic articulated open-world roamers across major wilderness biomes:
 * - `cfam_for_crowned_elder_stag`: `ancient_dense_pinewood`, `silverwoods`
 * - `cfam_stp_wild_aurochs_bull`: `steppe_grassland`, `windscar_prairie`
 * - `cfam_alp_white_horned_griffin_cub`: `highland_windswept_larch`, `alpine_frost_ridge`
 * - `cfam_des_sand_wyvern_hatchling`: `amber_canyon_badlands`, `red_mesa`
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as elderStagEntry,
  VARIANT_MATRIX as elderStagVariants,
} from './cfam_for_crowned_elder_stag.js';
import {
  ASSET_ENTRY as aurochsBullEntry,
  VARIANT_MATRIX as aurochsBullVariants,
} from './cfam_stp_wild_aurochs_bull.js';
import {
  ASSET_ENTRY as griffinCubEntry,
  VARIANT_MATRIX as griffinCubVariants,
} from './cfam_alp_white_horned_griffin_cub.js';
import {
  ASSET_ENTRY as sandWyvernEntry,
  VARIANT_MATRIX as sandWyvernVariants,
} from './cfam_des_sand_wyvern_hatchling.js';

export const PACK_ID = 'pack_wilderness_megafauna_expansion';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const ENTRIES = Object.freeze([
  elderStagEntry,
  aurochsBullEntry,
  griffinCubEntry,
  sandWyvernEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  cfam_for_crowned_elder_stag: elderStagVariants,
  cfam_stp_wild_aurochs_bull: aurochsBullVariants,
  cfam_alp_white_horned_griffin_cub: griffinCubVariants,
  cfam_des_sand_wyvern_hatchling: sandWyvernVariants,
});

export const MEGAFAUNA_BIOME_LINKS = Object.freeze({
  ancient_dense_pinewood: Object.freeze([
    Object.freeze({
      assetId: 'cfam_for_crowned_elder_stag',
      role: 'mythic_forest_roamer',
      roamGroup: 'woodland_megafauna',
      weight: 1.25,
      subBiomes: Object.freeze(['ancient_dense_pinewood', 'silverwoods']),
    }),
  ]),
  silverwoods: Object.freeze([
    Object.freeze({
      assetId: 'cfam_for_crowned_elder_stag',
      role: 'mythic_forest_roamer',
      roamGroup: 'woodland_megafauna',
      weight: 1.4,
      variantId: 'elder_stag_silverwood_frost_lichen',
      subBiomes: Object.freeze(['silverwoods']),
    }),
  ]),
  steppe_grassland: Object.freeze([
    Object.freeze({
      assetId: 'cfam_stp_wild_aurochs_bull',
      role: 'wild_herd_megafauna',
      roamGroup: 'steppe_megafauna',
      weight: 1.35,
      subBiomes: Object.freeze(['steppe_grassland', 'windscar_prairie']),
    }),
  ]),
  highland_windswept_larch: Object.freeze([
    Object.freeze({
      assetId: 'cfam_alp_white_horned_griffin_cub',
      role: 'exotic_winged_juvenile_roamer',
      roamGroup: 'alpine_exotics',
      weight: 1.15,
      subBiomes: Object.freeze(['highland_windswept_larch', 'alpine_frost_ridge']),
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'cfam_des_sand_wyvern_hatchling',
      role: 'exotic_draconic_roamer',
      roamGroup: 'canyon_exotics',
      weight: 1.2,
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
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
  megafaunaBiomeLinks: MEGAFAUNA_BIOME_LINKS,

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
