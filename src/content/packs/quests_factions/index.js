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
import {
  PROP_VOXEL_SIZE_METERS,
  buildPropDescriptorMetricsIndex,
} from './voxelPropSculptors.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p3Mod0 from './p3a_staff_hearth_monster_cook_bram.js';

export const PACK_ID = 'pack_c2_quests_factions_contracts';
export { SAGA_ARC_ID_CINDER_GOLDEN_ECHOES, SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT };

const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_BY_ID = buildPropDescriptorMetricsIndex(DESCRIPTOR_METRICS);

const RAW_QUESTS_FACTIONS_ENTRIES = Object.freeze([
  ...QUEST_CHAIN_ENTRIES,
  ...SAGA_NODE_ENTRIES,
  ...FACTION_TERRITORY_ENTRIES,
  ...HIRED_STAFF_CONTRACT_ENTRIES,
]);

for (let i = 0; i < RAW_QUESTS_FACTIONS_ENTRIES.length; i += 1) {
  const baseEntry = RAW_QUESTS_FACTIONS_ENTRIES[i];
  const measured = DESCRIPTOR_METRICS_BY_ID.get(baseEntry.id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${baseEntry.id}" in ${PACK_ID}`);
  }
  if (
    Math.abs(measured.voxelSizeMeters - PROP_VOXEL_SIZE_METERS) > DESCRIPTOR_METRICS_VOXEL_EPSILON
  ) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${baseEntry.id}": stored=${measured.voxelSizeMeters}, expected=${PROP_VOXEL_SIZE_METERS}`
    );
  }
  if (measured.declaredVertices !== baseEntry.budget.declaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${baseEntry.id}": stored=${measured.declaredVertices}, expected=${baseEntry.budget.declaredVertices}`
    );
  }
  if (measured.declaredPrimitives !== baseEntry.budget.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${baseEntry.id}": stored=${measured.declaredPrimitives}, expected=${baseEntry.budget.declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== baseEntry.budget.declaredDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${baseEntry.id}": stored=${measured.declaredDrawCalls}, expected=${baseEntry.budget.declaredDrawCalls}`
    );
  }
}

if (DESCRIPTOR_METRICS_BY_ID.size !== RAW_QUESTS_FACTIONS_ENTRIES.length) {
  const knownIds = new Set(RAW_QUESTS_FACTIONS_ENTRIES.map((entry) => entry.id));
  const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${RAW_QUESTS_FACTIONS_ENTRIES.length}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}

export const QUESTS_FACTIONS_ENTRIES = Object.freeze(
  RAW_QUESTS_FACTIONS_ENTRIES.map(upgradeQuestsFactionsEntry)
);

let _loadScopeSeq = 0;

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
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(
      QUESTS_FACTIONS_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!activeScope || !activeScope.disposed)) {
        stop();
      }
    };

    if (activeScope) {
      if (typeof activeScope.onDispose === 'function') {
        try {
          const cancel = activeScope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } catch (err) {
          disposed = true;
          throw err;
        }
      } else if (typeof activeScope.trackDisposable === 'function') {
        _loadScopeSeq += 1;
        try {
          const tracked = activeScope.trackDisposable(
            () => {
              cancelScope = null;
              dispose();
            },
            { id: `pack_load_${PACK_ID}_${_loadScopeSeq}`, category: 'disposable' }
          );
          if (tracked && typeof tracked.release === 'function' && !disposed) {
            cancelScope = () => tracked.release();
          }
        } catch (err) {
          disposed = true;
          throw err;
        }
      }
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: QUESTS_FACTIONS_ENTRIES,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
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
