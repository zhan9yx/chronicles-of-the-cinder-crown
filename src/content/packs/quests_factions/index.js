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
import * as _p6fMod0 from './p6f_c2_qf_quest_copperanvil_stolen_blast_blueprint.js';
import * as _p6fMod1 from './p6f_c2_qf_quest_golden_belfry_unmailed_letter.js';
import * as _p6fMod2 from './p6f_c2_qf_quest_greyharbor_pearl_mutiny_ledger.js';
import * as _p6fMod3 from './p6f_c2_qf_saga_node_1_tavern_miller_rumor.js';
import * as _p6fMod4 from './p6f_c2_qf_saga_node_2_labyrinth_mill_journal.js';
import * as _p6fMod5 from './p6f_c2_qf_saga_node_3_appraised_hero_chronometer.js';
import * as _p6aMod0 from './p6a_c5_qf_quest_guild_roofed_bounty_noticeboard.js';
import * as _p6aMod1 from './p6a_c5_qf_saga_weathered_crossroads_oath_stele.js';
import * as _p6aMod2 from './p6a_c5_qf_staff_town_lantern_night_watchman.js';
import * as _w8aMod0 from './standalone/w8_atomic_c2_qf_faction_deepforge_artificer_consortium.js';
import * as _w8aMod1 from './standalone/w8_atomic_c2_qf_faction_emerald_mist_wardens.js';
import * as _w8aMod2 from './standalone/w8_atomic_c2_qf_faction_southern_free_maritime_syndicate.js';
import * as _w8aMod3 from './standalone/w8_atomic_c2_qf_faction_wayfarer_cartographer_guild.js';
import * as _w8aMod4 from './standalone/w8_atomic_c2_qf_quest_mistfen_plague_antidote_feast.js';
import * as _w8aMod5 from './standalone/w8_atomic_c2_qf_saga_node_4_campfire_mandrake_stew_memory.js';
import * as _w8aMod6 from './standalone/w8_atomic_c2_qf_saga_node_5_overworld_belfry_resonance.js';
import * as _w8aMod7 from './standalone/w8_atomic_c2_qf_staff_abacus_shopkeeper_wendell.js';
import * as _w8aMod8 from './standalone/w8_atomic_c2_qf_staff_anvil_master_artisan_helga.js';
import * as _w8aMod9 from './standalone/w8_atomic_c2_qf_staff_caravan_herb_buyer_lin.js';
import * as _w8aMod10 from './standalone/w8_atomic_c2_qf_staff_nightwatch_shield_guard_tor.js';
import * as _w8aMod11 from './standalone/w8_atomic_c2_qf_staff_nimble_floor_clerk_pip.js';
import * as _w8aMod12 from './standalone/w8_atomic_c5_qf_faction_free_road_wardens_banner.js';
import * as _w8aMod13 from './standalone/w8_atomic_c5_qf_quest_missing_grain_convoy_audit.js';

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
  c2_qf_quest_copperanvil_stolen_blast_blueprint: Object.freeze({ mod: _p6fMod0, vs: 0.01, span: Object.freeze([63, 38, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.265, y: 0, z: -0.2 }), max: Object.freeze({ x: 0.265, y: 0.24, z: 0.2 }) }) }),
  c2_qf_quest_golden_belfry_unmailed_letter: Object.freeze({ mod: _p6fMod1, vs: 0.008, span: Object.freeze([55, 44, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0, z: -0.148 }), max: Object.freeze({ x: 0.204, y: 0.256, z: 0.148 }) }) }),
  c2_qf_quest_greyharbor_pearl_mutiny_ledger: Object.freeze({ mod: _p6fMod2, vs: 0.008, span: Object.freeze([59, 34, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.22, y: 0, z: -0.156 }), max: Object.freeze({ x: 0.22, y: 0.232, z: 0.156 }) }) }),
  c2_qf_saga_node_1_tavern_miller_rumor: Object.freeze({ mod: _p6fMod3, vs: 0.01, span: Object.freeze([57, 46, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.265, y: 0, z: -0.155 }), max: Object.freeze({ x: 0.265, y: 0.42, z: 0.155 }) }) }),
  c2_qf_saga_node_2_labyrinth_mill_journal: Object.freeze({ mod: _p6fMod4, vs: 0.01, span: Object.freeze([58, 24, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.28, y: 0, z: -0.21 }), max: Object.freeze({ x: 0.28, y: 0.23, z: 0.21 }) }) }),
  c2_qf_saga_node_3_appraised_hero_chronometer: Object.freeze({ mod: _p6fMod5, vs: 0.009, span: Object.freeze([52, 32, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0, z: -0.1935 }), max: Object.freeze({ x: 0.162, y: 0.27, z: 0.1935 }) }) }),
  c5_qf_quest_guild_roofed_bounty_noticeboard: Object.freeze({ mod: _p6aMod0, vs: 0.022, span: Object.freeze([112, 124, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -1.133, y: 0, z: -0.484 }), max: Object.freeze({ x: 1.133, y: 2.706, z: 0.484 }) }) }),
  c5_qf_saga_weathered_crossroads_oath_stele: Object.freeze({ mod: _p6aMod1, vs: 0.025, span: Object.freeze([52, 86, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5625, y: 0, z: -0.4375 }), max: Object.freeze({ x: 0.5625, y: 2.1, z: 0.4375 }) }) }),
  c5_qf_staff_town_lantern_night_watchman: Object.freeze({ mod: _p6aMod2, vs: 0.025, span: Object.freeze([54, 92, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5, y: 0, z: -0.3125 }), max: Object.freeze({ x: 0.5, y: 2.275, z: 0.3125 }) }) }),
  c2_qf_faction_deepforge_artificer_consortium: Object.freeze({ mod: _w8aMod0, vs: 0.016, span: Object.freeze([79, 121, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.632, y: 0, z: -0.384 }), max: Object.freeze({ x: 0.632, y: 1.936, z: 0.384 }) }) }),
  c2_qf_faction_emerald_mist_wardens: Object.freeze({ mod: _w8aMod1, vs: 0.016, span: Object.freeze([63, 131, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.504, y: 0, z: -0.352 }), max: Object.freeze({ x: 0.504, y: 2.096, z: 0.352 }) }) }),
  c2_qf_faction_southern_free_maritime_syndicate: Object.freeze({ mod: _w8aMod2, vs: 0.02, span: Object.freeze([88, 143, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0, z: -0.56 }), max: Object.freeze({ x: 0.88, y: 2.86, z: 0.56 }) }) }),
  c2_qf_faction_wayfarer_cartographer_guild: Object.freeze({ mod: _w8aMod3, vs: 0.02, span: Object.freeze([96, 108, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0, z: -0.6 }), max: Object.freeze({ x: 0.96, y: 2.16, z: 0.6 }) }) }),
  c2_qf_quest_mistfen_plague_antidote_feast: Object.freeze({ mod: _w8aMod4, vs: 0.02, span: Object.freeze([108, 57, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0, z: -0.48 }), max: Object.freeze({ x: 1.08, y: 1.14, z: 0.48 }) }) }),
  c2_qf_saga_node_4_campfire_mandrake_stew_memory: Object.freeze({ mod: _w8aMod5, vs: 0.02, span: Object.freeze([69, 78, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0, z: -0.66 }), max: Object.freeze({ x: 0.69, y: 1.56, z: 0.66 }) }) }),
  c2_qf_saga_node_5_overworld_belfry_resonance: Object.freeze({ mod: _w8aMod6, vs: 0.02, span: Object.freeze([64, 103, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.64, y: 0, z: -0.64 }), max: Object.freeze({ x: 0.64, y: 2.06, z: 0.64 }) }) }),
  c2_qf_staff_abacus_shopkeeper_wendell: Object.freeze({ mod: _w8aMod7, vs: 0.024, span: Object.freeze([64, 55, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.768, y: 0, z: -0.384 }), max: Object.freeze({ x: 0.768, y: 1.32, z: 0.384 }) }) }),
  c2_qf_staff_anvil_master_artisan_helga: Object.freeze({ mod: _w8aMod8, vs: 0.024, span: Object.freeze([49, 44, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0, z: -0.396 }), max: Object.freeze({ x: 0.588, y: 1.056, z: 0.396 }) }) }),
  c2_qf_staff_caravan_herb_buyer_lin: Object.freeze({ mod: _w8aMod9, vs: 0.024, span: Object.freeze([62, 71, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.744, y: 0, z: -0.372 }), max: Object.freeze({ x: 0.744, y: 1.704, z: 0.372 }) }) }),
  c2_qf_staff_nightwatch_shield_guard_tor: Object.freeze({ mod: _w8aMod10, vs: 0.016, span: Object.freeze([75, 125, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0, z: -0.376 }), max: Object.freeze({ x: 0.6, y: 2, z: 0.376 }) }) }),
  c2_qf_staff_nimble_floor_clerk_pip: Object.freeze({ mod: _w8aMod11, vs: 0.014, span: Object.freeze([91, 84, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.637, y: 0, z: -0.357 }), max: Object.freeze({ x: 0.637, y: 1.176, z: 0.357 }) }) }),
  c5_qf_faction_free_road_wardens_banner: Object.freeze({ mod: _w8aMod12, vs: 0.016, span: Object.freeze([65, 150, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.52, y: 0, z: -0.232 }), max: Object.freeze({ x: 0.52, y: 2.4, z: 0.232 }) }) }),
  c5_qf_quest_missing_grain_convoy_audit: Object.freeze({ mod: _w8aMod13, vs: 0.02, span: Object.freeze([92, 39, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.92, y: 0, z: -0.72 }), max: Object.freeze({ x: 0.92, y: 0.78, z: 0.72 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
