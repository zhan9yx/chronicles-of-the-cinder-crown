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
import * as _p45Mod0 from './p4s2_camp_adit_supply_hearth.js';
import * as _p45Mod1 from './p4s2_camp_cliff_lee_shelter.js';
import * as _p45Mod2 from './p4s2_camp_dark_river_boatyard.js';
import * as _p45Mod3 from './p4s2_camp_glowmoss_apothecary.js';
import * as _p45Mod4 from './p4s2_camp_outpost_pavilion.js';
import * as _p45Mod5 from './p4s2_camp_winch_cage_station.js';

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
  c7_dw_camp_adit_supply_hearth: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([120, 92, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 5.6, y: 8.9, z: 4.8 }) }) }),
  c7_dw_camp_cliff_lee_shelter: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([148, 100, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.16, y: 7.12, z: 4.2 }) }) }),
  c7_dw_camp_dark_river_boatyard: Object.freeze({ mod: _p45Mod2, vs: 0.08, span: Object.freeze([144, 98, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.0, y: 7.04, z: 4.48 }) }) }),
  c7_dw_camp_glowmoss_apothecary: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([156, 124, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 5.12, y: 7.92, z: 4.16 }) }) }),
  c7_dw_camp_outpost_pavilion: Object.freeze({ mod: _p45Mod4, vs: 0.08, span: Object.freeze([144, 140, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -5.16 }), max: Object.freeze({ x: 5.16, y: 10.48, z: 5.16 }) }) }),
  c7_dw_camp_winch_cage_station: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([148, 112, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.04 }), max: Object.freeze({ x: 5.0, y: 8.96, z: 4.04 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
