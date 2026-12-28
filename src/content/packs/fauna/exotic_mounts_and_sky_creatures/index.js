/**
 * @file src/content/packs/fauna/exotic_mounts_and_sky_creatures/index.js
 * Pure JS zero-Three.js Exotic Regional Mounts & Sky/Cavern Creatures Pack
 * (`pack_exotic_mounts_and_sky_creatures`).
 *
 * Four articulated exotic regional mounts and cavern gliders:
 * - `crt_alpine_golden_gryphon_soarer`: `alpine_snowpeak` / `marches_ironthorn` (`saddleSocket`)
 * - `crt_karst_crystalback_dire_ram`: `terracotta_canyon` / `commonwealth_copperanvil` (`saddleSocket`)
 * - `crt_steppe_plumed_terror_strider`: `steppe_windgrass_plateau` / `neutral_steppe_nomad_khanate` (`saddleSocket`)
 * - `crt_underdark_bioluminescent_manta_glider`: `underdark_mycelium_cavern` / `underdark_drow_enclave`
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as gryphonEntry,
  VARIANT_MATRIX as gryphonVariants,
} from './crt_alpine_golden_gryphon_soarer.js';
import {
  ASSET_ENTRY as direRamEntry,
  VARIANT_MATRIX as direRamVariants,
} from './crt_karst_crystalback_dire_ram.js';
import {
  ASSET_ENTRY as terrorStriderEntry,
  VARIANT_MATRIX as terrorStriderVariants,
} from './crt_steppe_plumed_terror_strider.js';
import {
  ASSET_ENTRY as mantaGliderEntry,
  VARIANT_MATRIX as mantaGliderVariants,
} from './crt_underdark_bioluminescent_manta_glider.js';

export const PACK_ID = 'pack_exotic_mounts_and_sky_creatures';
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
  gryphonEntry,
  direRamEntry,
  terrorStriderEntry,
  mantaGliderEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_alpine_golden_gryphon_soarer: gryphonVariants,
  crt_karst_crystalback_dire_ram: direRamVariants,
  crt_steppe_plumed_terror_strider: terrorStriderVariants,
  crt_underdark_bioluminescent_manta_glider: mantaGliderVariants,
});

export const EXOTIC_FAUNA_BIOME_LINKS = Object.freeze({
  alpine_snowpeak: Object.freeze([
    Object.freeze({
      assetId: 'crt_alpine_golden_gryphon_soarer',
      polityId: 'marches_ironthorn',
      role: 'exotic_sky_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.25,
      subBiomes: Object.freeze(['alpine_snowpeak', 'alpine_frost_ridge']),
    }),
  ]),
  terracotta_canyon: Object.freeze([
    Object.freeze({
      assetId: 'crt_karst_crystalback_dire_ram',
      polityId: 'commonwealth_copperanvil',
      role: 'exotic_mountain_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.3,
      subBiomes: Object.freeze(['terracotta_canyon', 'amber_canyon_badlands']),
    }),
  ]),
  steppe_windgrass_plateau: Object.freeze([
    Object.freeze({
      assetId: 'crt_steppe_plumed_terror_strider',
      polityId: 'neutral_steppe_nomad_khanate',
      role: 'exotic_steppe_mount',
      rideable: true,
      hasSaddleSocket: true,
      weight: 1.35,
      subBiomes: Object.freeze(['steppe_windgrass_plateau', 'steppe_grassland']),
    }),
  ]),
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'crt_underdark_bioluminescent_manta_glider',
      polityId: 'underdark_drow_enclave',
      role: 'exotic_cavern_glider',
      rideable: false,
      hasSaddleSocket: false,
      weight: 1.2,
      subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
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
  exoticFaunaBiomeLinks: EXOTIC_FAUNA_BIOME_LINKS,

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
