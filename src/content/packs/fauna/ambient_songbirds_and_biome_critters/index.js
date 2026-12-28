/**
 * @file src/content/packs/fauna/ambient_songbirds_and_biome_critters/index.js
 * Pure zero-Three.js lazy aggregation pack for four BotW-inspired articulated
 * small ambient open-world biome critters (`pack_ambient_songbirds_and_biome_critters`,
 * vs = 0.016m..0.018m):
 *   - `crt_amb_meadow_golden_pheasant` (`wildflower_meadow`)
 *   - `crt_amb_alpine_frost_snowhare` (`alpine_frost_ridge`)
 *   - `crt_amb_mistfen_jade_lantern_frog` (`mistfen_willow_mire`)
 *   - `crt_amb_canyon_crested_roadrunner` (`amber_canyon_badlands`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as pheasantEntry,
  VARIANT_MATRIX as pheasantVariants,
} from './crt_amb_meadow_golden_pheasant.js';
import {
  ASSET_ENTRY as snowhareEntry,
  VARIANT_MATRIX as snowhareVariants,
} from './crt_amb_alpine_frost_snowhare.js';
import {
  ASSET_ENTRY as lanternFrogEntry,
  VARIANT_MATRIX as lanternFrogVariants,
} from './crt_amb_mistfen_jade_lantern_frog.js';
import {
  ASSET_ENTRY as roadrunnerEntry,
  VARIANT_MATRIX as roadrunnerVariants,
} from './crt_amb_canyon_crested_roadrunner.js';
import { NINE_CANONICAL_POLITY_IDS } from './ambientCrittersRigKit.js';

export const PACK_ID = 'pack_ambient_songbirds_and_biome_critters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  pheasantEntry,
  snowhareEntry,
  lanternFrogEntry,
  roadrunnerEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_amb_meadow_golden_pheasant: pheasantVariants,
  crt_amb_alpine_frost_snowhare: snowhareVariants,
  crt_amb_mistfen_jade_lantern_frog: lanternFrogVariants,
  crt_amb_canyon_crested_roadrunner: roadrunnerVariants,
});

export const AMBIENT_CRITTER_BIOME_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze([
    Object.freeze({
      assetId: 'crt_amb_meadow_golden_pheasant',
      polityId: 'kingdom_morningstar',
      subBiomes: Object.freeze(['wildflower_meadow', 'sunlit_glade']),
      tier: 1,
      role: 'meadow_ambient_gamebird',
      trophicTier: 'ambient_forager',
      encounterGroup: 'ambient_songbirds_and_biome_critters',
      weight: 1.4,
    }),
  ]),
  alpine_frost_ridge: Object.freeze([
    Object.freeze({
      assetId: 'crt_amb_alpine_frost_snowhare',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak']),
      tier: 1,
      role: 'alpine_ambient_snowhare',
      trophicTier: 'ambient_herbivore',
      encounterGroup: 'ambient_songbirds_and_biome_critters',
      weight: 1.5,
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_amb_mistfen_jade_lantern_frog',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'whispering_forest']),
      tier: 1,
      role: 'mistfen_ambient_lantern_frog',
      trophicTier: 'ambient_insectivore',
      encounterGroup: 'ambient_songbirds_and_biome_critters',
      weight: 1.6,
    }),
  ]),
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_amb_canyon_crested_roadrunner',
      polityId: 'neutral_steppe_nomad_khanate',
      subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
      tier: 1,
      role: 'canyon_ambient_runner_bird',
      trophicTier: 'ambient_insectivore',
      encounterGroup: 'ambient_songbirds_and_biome_critters',
      weight: 1.35,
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
  ambientCritterBiomeLinks: AMBIENT_CRITTER_BIOME_LINKS,
  lazyLoadable: true,
  entries: ENTRIES,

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
