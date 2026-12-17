/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/index.js
 * Wave 7 Round C7 Agent 10 (`pack_c7_deepwell_biomes_and_living_npcs`) lazy-loadable
 * polymorphic asset pack (`domain: 'labyrinth_structures'`), upgraded 48/48 to V3 Mastercraft.
 *
 * Exports 48 entries:
 * - 18 heterogeneous 100-Floor Deepwell biome strata (`SubterraneanStratumBiomeBase`, Floors 1-100)
 * - 6 subterranean safe-zone rest camps (`LabyrinthInhabitedStructureBase`, doorClearWidthM >= 1.8m)
 * - 24 people-first living resident household/caravan/guild multi-solution encounter templates
 *   (`QuestChainGraphBase` & `InterconnectedSagaThreadNodeBase`, 3 resolution paths each)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  DEEPWELL_BIOME_WONDER_ENTRIES as RAW_BIOME_WONDER_ENTRIES,
  DEEPWELL_SAFE_CAMP_ENTRIES as RAW_SAFE_CAMP_ENTRIES,
} from './deepwellBiomesAndCamps.js';
import { LIVING_NPC_ENCOUNTER_ENTRIES as RAW_LIVING_NPC_ENTRIES } from './livingNpcEncounters.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgradeDeepwellPart1Entry } from './mastercraftPart1.js';
import { upgradeDeepwellPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_clockwork_sluice_floodgate.js';

export const PACK_ID = 'pack_c7_deepwell_biomes_and_living_npcs';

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

function applyMastercraftChain(entry) {
  const afterPart1 = entry.craftTier === MASTER ? entry : upgradeDeepwellPart1Entry(entry);
  return afterPart1.craftTier === MASTER ? afterPart1 : upgradeDeepwellPart2Entry(afterPart1);
}

export const DEEPWELL_BIOME_WONDER_ENTRIES = Object.freeze(
  RAW_BIOME_WONDER_ENTRIES.map(applyMastercraftChain)
);

export const DEEPWELL_SAFE_CAMP_ENTRIES = Object.freeze(
  RAW_SAFE_CAMP_ENTRIES.map(applyMastercraftChain)
);

export const LIVING_NPC_ENCOUNTER_ENTRIES = Object.freeze(
  RAW_LIVING_NPC_ENTRIES.map(applyMastercraftChain)
);

export const DEEPWELL_AND_LIVING_NPC_ENTRIES = Object.freeze([
  ...DEEPWELL_BIOME_WONDER_ENTRIES,
  ...DEEPWELL_SAFE_CAMP_ENTRIES,
  ...LIVING_NPC_ENCOUNTER_ENTRIES,
]);

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  SubterraneanStratumBiomeBase: 'registerSubterraneanStratumBiome',
  LabyrinthInhabitedStructureBase: 'registerLabyrinthInhabitedStructure',
  QuestChainGraphBase: 'registerQuestChain',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
});

export function resolveDeepwellStrataForFloor(floorNumber) {
  const f = Math.max(1, Math.min(100, Math.round(Number(floorNumber) || 1)));
  const biomes = DEEPWELL_BIOME_WONDER_ENTRIES.filter(
    (e) => f >= e.deepwellFloorBand[0] && f <= e.deepwellFloorBand[1]
  );
  const safeCamps = DEEPWELL_SAFE_CAMP_ENTRIES.filter(
    (e) => f >= e.deepwellFloorBand[0] && f <= e.deepwellFloorBand[1]
  );
  return Object.freeze({ floor: f, biomes, safeCamps });
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'labyrinth_structures',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'SubterraneanStratumBiomeBase',
    'LabyrinthInhabitedStructureBase',
    'QuestChainGraphBase',
    'InterconnectedSagaThreadNodeBase',
  ]),
  lazyLoadable: true,
  entries: DEEPWELL_AND_LIVING_NPC_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      DEEPWELL_AND_LIVING_NPC_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: DEEPWELL_AND_LIVING_NPC_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    });

    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(() => {
        loadedHandle.dispose();
      });
    }

    return loadedHandle;
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (let i = 0; i < DEEPWELL_AND_LIVING_NPC_ENTRIES.length; i += 1) {
      const entry = DEEPWELL_AND_LIVING_NPC_ENTRIES[i];
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      if (!methodName || typeof registry[methodName] !== 'function') {
        throw new Error(
          `WorldContentRegistry is missing method "${methodName}" for baseClass "${entry.baseClass}"`
        );
      }
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    // Stateless pack descriptor; runtime visual meshes dispose via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c7_dw_clockwork_sluice_floodgate: Object.freeze({ mod: _p3Mod0, vs: 0.04, span: Object.freeze([132, 116, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.56, y: 0.0, z: -1.92 }), max: Object.freeze({ x: 2.56, y: 4.52, z: 1.92 }) }), kineticParts: [] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
