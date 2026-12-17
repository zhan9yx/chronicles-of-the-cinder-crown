/**
 * @file src/content/packs/quests_factions/index.js
 * Track C C2-10 & Round C5 C5-06 (`quests_factions`) lazy-loadable polymorphic asset pack
 * (`pack_c2_quests_factions_contracts`).
 *
 * Exports 25 grounded 3D micro-voxel prop assets and polymorphic runtime instances
 * (20 preserved `c2_qf_*` IDs + 5 new `c5_qf_*` field investigation & guild commission props):
 * - 7 Multi-Stage Branching Quest Chains (`QuestChainGraphBase`, D&D 5e DC <= 19 <= 21)
 * - 6 Cross-Stratum & Crossroads Saga Thread Nodes (`InterconnectedSagaThreadNodeBase`)
 * - 5 Cross-Region Faction Territories & Patrol Networks (`FactionTerritoryBase`)
 * - 7 Hired NPC Premises Staff Contracts (`HiredNpcStaffContractBase`, 6 roles, 5-15 GP/day, 0 raw affinity leaks)
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  QUEST_CHAIN_ENTRIES,
  SAGA_NODE_ENTRIES,
  SAGA_ARC_ID_CINDER_GOLDEN_ECHOES,
  SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT,
} from './questsAndSagaData.js';
import { upgradeQuestsFactionsEntry } from './mastercraftPart1.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  FACTION_TERRITORY_ENTRIES,
  HIRED_STAFF_CONTRACT_ENTRIES,
} from './factionsAndStaffData.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p3Mod0 from './p3a_staff_hearth_monster_cook_bram.js';

export const PACK_ID = 'pack_c2_quests_factions_contracts';
export { SAGA_ARC_ID_CINDER_GOLDEN_ECHOES, SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT };

export const QUESTS_FACTIONS_ENTRIES = Object.freeze(
  [
    ...QUEST_CHAIN_ENTRIES,
    ...SAGA_NODE_ENTRIES,
    ...FACTION_TERRITORY_ENTRIES,
    ...HIRED_STAFF_CONTRACT_ENTRIES,
  ].map(upgradeQuestsFactionsEntry)
);

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  QuestChainGraphBase: 'registerQuestChain',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
  FactionTerritoryBase: 'registerFaction',
  HiredNpcStaffContractBase: 'registerHiredNpcStaffContract',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'quests_factions',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'QuestChainGraphBase',
    'InterconnectedSagaThreadNodeBase',
    'FactionTerritoryBase',
    'HiredNpcStaffContractBase',
  ]),
  lazyLoadable: true,
  entries: QUESTS_FACTIONS_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      QUESTS_FACTIONS_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: QUESTS_FACTIONS_ENTRIES,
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
    for (let i = 0; i < QUESTS_FACTIONS_ENTRIES.length; i += 1) {
      const entry = QUESTS_FACTIONS_ENTRIES[i];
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
    // Stateless pack descriptor; all runtime visual meshes dispose via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c2_qf_staff_hearth_monster_cook_bram: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([104, 72, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.384, y: 0.0, z: -0.272 }), max: Object.freeze({ x: 0.384, y: 0.544, z: 0.272 }) }), kineticParts: [] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
