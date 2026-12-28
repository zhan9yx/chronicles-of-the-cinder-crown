/**
 * @file src/content/packs/fauna/insectoid_and_arachnid_swarm/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated fantasy giant
 * insectoid monsters (`pack_insectoid_and_arachnid_swarm`):
 *   - `crt_desert_gilded_amber_mantis` (`amber_canyon_badlands`, ~1.50m x 1.68m x 2.18m)
 *   - `crt_mistfen_giant_horned_stag_beetle` (`mistfen_willow_mire`, ~1.55m x 1.25m x 2.18m)
 *   - `crt_underdark_glow_carapace_centipede` (`underdark_mycelium_cavern`, ~1.40m x 1.60m x 2.40m)
 *   - `crt_forest_giant_lunar_silk_moth` (`whispering_forest`, ~2.50m x 1.63m x 1.15m)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, explicit canonical non-fluid
 * `materialKeys` passed directly to `new VoxelCraftGrid(...)`, exact LOD0/LOD1
 * grounding (`minY === 0`), zero floating 6-connected components, and
 * `drawCalls <= 18` per monster.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as amberMantisEntry,
  VARIANT_MATRIX as amberMantisVariants,
} from './crt_desert_gilded_amber_mantis.js';
import {
  ASSET_ENTRY as stagBeetleEntry,
  VARIANT_MATRIX as stagBeetleVariants,
} from './crt_mistfen_giant_horned_stag_beetle.js';
import {
  ASSET_ENTRY as glowCentipedeEntry,
  VARIANT_MATRIX as glowCentipedeVariants,
} from './crt_underdark_glow_carapace_centipede.js';
import {
  ASSET_ENTRY as lunarMothEntry,
  VARIANT_MATRIX as lunarMothVariants,
} from './crt_forest_giant_lunar_silk_moth.js';

export const PACK_ID = 'pack_insectoid_and_arachnid_swarm';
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
  amberMantisEntry,
  stagBeetleEntry,
  glowCentipedeEntry,
  lunarMothEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  crt_desert_gilded_amber_mantis: amberMantisVariants,
  crt_mistfen_giant_horned_stag_beetle: stagBeetleVariants,
  crt_underdark_glow_carapace_centipede: glowCentipedeVariants,
  crt_forest_giant_lunar_silk_moth: lunarMothVariants,
});

export const INSECTOID_BIOME_LINKS = Object.freeze({
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_desert_gilded_amber_mantis',
      subBiomes: Object.freeze(['amber_canyon_badlands']),
      tier: 2,
      role: 'canyon_ambush_mantis',
      encounterGroup: 'badlands_insectoid_swarm',
      dimensionsM: Object.freeze({ width: 1.525, height: 1.65, length: 2.15 }),
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_mistfen_giant_horned_stag_beetle',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 2,
      role: 'mire_armored_beetle_juggernaut',
      encounterGroup: 'mistfen_insectoid_swarm',
      dimensionsM: Object.freeze({ width: 1.675, height: 1.25, length: 2.2 }),
    }),
  ]),
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'crt_underdark_glow_carapace_centipede',
      subBiomes: Object.freeze(['underdark_mycelium_cavern']),
      tier: 2,
      role: 'cavern_bioluminescent_centipede',
      encounterGroup: 'underdark_insectoid_swarm',
      dimensionsM: Object.freeze({ width: 1.325, height: 1.625, length: 2.4 }),
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_forest_giant_lunar_silk_moth',
      subBiomes: Object.freeze(['whispering_forest']),
      tier: 2,
      role: 'nocturnal_forest_moth_guardian',
      encounterGroup: 'whispering_forest_insectoids',
      dimensionsM: Object.freeze({ width: 2.475, height: 1.6, length: 1.05 }),
    }),
  ]),
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  insectoidBiomeLinks: INSECTOID_BIOME_LINKS,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) {
        if (inst && typeof inst.dispose === 'function') inst.dispose();
      }
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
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

export default pack;
