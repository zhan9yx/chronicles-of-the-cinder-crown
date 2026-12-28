/**
 * @file src/content/packs/fauna/elemental_and_construct_guardians/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated elemental and
 * construct guardians (`pack_elemental_and_construct_guardians`, vs = 0.03m):
 *   - `crt_copperanvil_brass_clockwork_automaton` (`terracotta_canyon` / `commonwealth_copperanvil`)
 *   - `crt_silverwoods_living_amber_treant_sentinel` (`whispering_forest` / `concord_emerald_bough`)
 *   - `crt_frostgate_glacial_ice_golem` (`alpine_snowpeak` / `marches_ironthorn`)
 *   - `crt_cinder_obsidian_magma_colossus` (`volcanic_cinder_badlands` / `cinder_abyss_cult`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, explicit canonical non-matte
 * non-fluid `materialKeys` passed directly to `new VoxelCraftGrid(...)`, strict
 * 6-connected limbs (`rawPruned === 0`), exact LOD0/LOD1 grounding (`minY === 0`),
 * and `drawCalls <= 12` per guardian.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  AUTOMATON_ENTRY,
  AUTOMATON_VARIANTS,
  TREANT_ENTRY,
  TREANT_VARIANTS,
} from './constructA.js';
import {
  COLOSSUS_ENTRY,
  COLOSSUS_VARIANTS,
  ICE_GOLEM_ENTRY,
  ICE_GOLEM_VARIANTS,
} from './constructB.js';
import { NINE_CANONICAL_POLITY_IDS } from './guardianRigHelper.js';

export const PACK_ID = 'pack_elemental_and_construct_guardians';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  AUTOMATON_ENTRY,
  TREANT_ENTRY,
  ICE_GOLEM_ENTRY,
  COLOSSUS_ENTRY,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_copperanvil_brass_clockwork_automaton: AUTOMATON_VARIANTS,
  crt_silverwoods_living_amber_treant_sentinel: TREANT_VARIANTS,
  crt_frostgate_glacial_ice_golem: ICE_GOLEM_VARIANTS,
  crt_cinder_obsidian_magma_colossus: COLOSSUS_VARIANTS,
});

export const GUARDIAN_BIOME_LINKS = Object.freeze({
  terracotta_canyon: Object.freeze([
    Object.freeze({
      assetId: 'crt_copperanvil_brass_clockwork_automaton',
      polityId: 'commonwealth_copperanvil',
      subBiomes: Object.freeze(['terracotta_canyon', 'red_mesa', 'copper_uplands']),
      tier: 3,
      role: 'clockwork_steam_sentinel',
      encounterGroup: 'elemental_construct_guardians',
      dimensionsM: Object.freeze({ width: 2.01, height: 2.34, length: 1.14 }),
    }),
  ]),
  whispering_forest: Object.freeze([
    Object.freeze({
      assetId: 'crt_silverwoods_living_amber_treant_sentinel',
      polityId: 'concord_emerald_bough',
      subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods']),
      tier: 3,
      role: 'amber_treant_guardian',
      encounterGroup: 'elemental_construct_guardians',
      dimensionsM: Object.freeze({ width: 1.95, height: 2.55, length: 0.96 }),
    }),
  ]),
  alpine_snowpeak: Object.freeze([
    Object.freeze({
      assetId: 'crt_frostgate_glacial_ice_golem',
      polityId: 'marches_ironthorn',
      subBiomes: Object.freeze(['alpine_snowpeak', 'alpine_frost_ridge', 'frozen_pass']),
      tier: 3,
      role: 'glacial_monolith_guardian',
      encounterGroup: 'elemental_construct_guardians',
      dimensionsM: Object.freeze({ width: 2.13, height: 2.49, length: 1.2 }),
    }),
  ]),
  volcanic_cinder_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crt_cinder_obsidian_magma_colossus',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['volcanic_cinder_badlands', 'cinder_charred_thicket', 'caldera_rim']),
      tier: 4,
      role: 'obsidian_caldera_colossus',
      encounterGroup: 'elemental_construct_guardians',
      dimensionsM: Object.freeze({ width: 2.19, height: 2.55, length: 1.08 }),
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
  guardianBiomeLinks: GUARDIAN_BIOME_LINKS,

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
