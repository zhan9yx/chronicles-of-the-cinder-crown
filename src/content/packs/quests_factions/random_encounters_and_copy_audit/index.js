/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/index.js
 * Round C6 Agent 10 (`pack_c6_random_encounters_and_copy_audit`) lazy-loadable polymorphic
 * random world encounter pool asset pack (`domain: 'quests_factions'`).
 *
 * Exports 32 high-replayability roadside encounters, bounty stakes, and narrative choices:
 * - 16 grounded 3D micro-voxel roadside encounter & bounty props/relics
 *   (`category: 'prop' | 'relic'`, bounds.min.y = 0, 6-BFS 0 floating voxels)
 * - 16 pure-data multi-branch narrative encounter graphs (`category: 'narrative'`)
 * - Every entry has a 2-6 character plain Chinese title, 25-60 character crisp roadside lore,
 *   zero external IP terms, zero AI cliches, and >= 3 distinct human-spoken approach branches.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { PROP_ENCOUNTER_ENTRIES } from './propEncounterEntries.js';
import { NARRATIVE_ENCOUNTER_ENTRIES } from './narrativeEncounterEntries.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_stolen_tax_chest.js';
import * as _p3Mod0 from './p3a_old_well_rumble.js';
import * as _p45Mod0 from './p5p_fog_guide_lantern.js';
import * as _p6aMod0 from './p6a_c6_enc_abandoned_watchtower.js';
import * as _p6bMod0 from './p6b_c6_enc_bridge_toll_post.js';
import * as _p6bMod1 from './p6b_c6_enc_collapsed_mine.js';
import * as _p6aMod1 from './p6a_c6_enc_spilled_ale_barrels.js';
import * as _w8aMod0 from './standalone/w8_atomic_c6_enc_lightning_charred_tree.js';
import * as _w8aMod1 from './standalone/w8_atomic_c6_enc_bard_campfire.js';
import * as _w8aMod2 from './standalone/w8_atomic_c6_enc_blight_fissure.js';
import * as _w8aMod3 from './standalone/w8_atomic_c6_enc_clear_beast_den.js';
import * as _w8aMod4 from './standalone/w8_atomic_c6_enc_dice_peddler_mat.js';
import * as _w8aMod5 from './standalone/w8_atomic_c6_enc_river_gold_pan.js';
import * as _w8aMod6 from './standalone/w8_atomic_c6_enc_smuggler_camp.js';
import * as _w8aMod7 from './standalone/w8_atomic_c6_enc_wandering_smith.js';

export const PACK_ID = 'pack_c6_random_encounters_and_copy_audit';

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

export const RANDOM_ENCOUNTER_ENTRIES = Object.freeze([
  ...PROP_ENCOUNTER_ENTRIES,
  ...NARRATIVE_ENCOUNTER_ENTRIES,
]);

let _loadScopeSeq = 0;

function isZeroBounds(bounds) {
  return (
    bounds &&
    bounds.min &&
    bounds.max &&
    bounds.min.x === 0 &&
    bounds.min.y === 0 &&
    bounds.min.z === 0 &&
    bounds.max.x === 0 &&
    bounds.max.y === 0 &&
    bounds.max.z === 0
  );
}

const KNOWN_ENTRY_IDS = new Set();
const METRICS_ROW_BY_ID = new Map();
if (!Array.isArray(DESCRIPTOR_METRICS?.rows)) {
  throw new TypeError(`${PACK_ID} descriptorMetrics.json rows must be an array`);
}
for (let i = 0; i < DESCRIPTOR_METRICS.rows.length; i += 1) {
  const row = DESCRIPTOR_METRICS.rows[i];
  if (row && typeof row.id === 'string') {
    METRICS_ROW_BY_ID.set(row.id, row);
  }
}
for (let i = 0; i < RANDOM_ENCOUNTER_ENTRIES.length; i += 1) {
  const entry = RANDOM_ENCOUNTER_ENTRIES[i];
  const id = entry?.id;
  if (typeof id !== 'string' || id.length === 0) {
    throw new TypeError(`Invalid entry id at index ${i} in ${PACK_ID}`);
  }
  if (KNOWN_ENTRY_IDS.has(id)) {
    throw new Error(`Duplicate entry id "${id}" in ${PACK_ID}`);
  }
  KNOWN_ENTRY_IDS.add(id);
  const row = METRICS_ROW_BY_ID.get(id);
  if (!row) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in ${PACK_ID}`);
  }
  if (entry.category === 'narrative') {
    const m = row.metrics;
    if (
      m.voxelSizeMeters !== 0 ||
      m.declaredVertices !== 0 ||
      m.declaredPrimitives !== 0 ||
      m.declaredDrawCalls !== 0 ||
      !isZeroBounds(m.bounds) ||
      !isZeroBounds(m.lod0?.bounds) ||
      !isZeroBounds(m.lod1?.bounds)
    ) {
      throw new Error(
        `descriptorMetrics.json narrative zero-metrics mismatch for "${id}" in ${PACK_ID}`
      );
    }
  }
}
if (DESCRIPTOR_METRICS.rows.length !== KNOWN_ENTRY_IDS.size) {
  const extraIds = DESCRIPTOR_METRICS.rows
    .map((row) => (row && typeof row.id === 'string' ? row.id : '<invalid>'))
    .filter((id) => !KNOWN_ENTRY_IDS.has(id));
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${KNOWN_ENTRY_IDS.size}, got ${DESCRIPTOR_METRICS.rows.length}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}
for (let i = 0; i < DESCRIPTOR_METRICS.rows.length; i += 1) {
  const rowId = DESCRIPTOR_METRICS.rows[i]?.id;
  if (!KNOWN_ENTRY_IDS.has(rowId)) {
    throw new Error(`Unexpected descriptorMetrics.json row id "${String(rowId)}" in ${PACK_ID}`);
  }
}

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  QuestChainGraphBase: 'registerQuestChain',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
  FactionTerritoryBase: 'registerFaction',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
});

export function filterEligibleRandomEncounters({
  biomeTag = null,
  partyLevel = 1,
  cooldownMap = null,
  currentDay = 0,
} = {}) {
  return RANDOM_ENCOUNTER_ENTRIES.filter((entry) => {
    const tpl = entry.encounterTemplate;
    if (!tpl || partyLevel < tpl.minPartyLevel) return false;
    if (biomeTag && !tpl.biomeTags.includes(biomeTag)) return false;
    if (cooldownMap && typeof cooldownMap === 'object' && entry.id in cooldownMap) {
      const lastDay = Number(cooldownMap[entry.id]);
      if (Number.isFinite(lastDay) && currentDay - lastDay < tpl.cooldownDays) {
        return false;
      }
    }
    return true;
  });
}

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
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: RANDOM_ENCOUNTER_ENTRIES,

  async load(scope = null) {
    const rawScope = scope && typeof scope === 'object' ? scope : null;
    const activeScope = rawScope && !rawScope.disposed ? rawScope : null;
    const instances = Object.freeze(
      RANDOM_ENCOUNTER_ENTRIES.map((entry) => entry.createInstance())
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
      try {
        if (typeof activeScope.onDispose === 'function') {
          const cancel = activeScope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } else if (typeof activeScope.trackDisposable === 'function') {
          _loadScopeSeq += 1;
          const tracked = activeScope.trackDisposable(
            () => {
              cancelScope = null;
              dispose();
            },
            {
              id: `pack_${PACK_ID}_load_${_loadScopeSeq}`,
              category: 'other',
            }
          );
          if (tracked && typeof tracked.release === 'function' && !disposed) {
            cancelScope = () => tracked.release();
          }
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: RANDOM_ENCOUNTER_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (let i = 0; i < RANDOM_ENCOUNTER_ENTRIES.length; i += 1) {
      const entry = RANDOM_ENCOUNTER_ENTRIES[i];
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
    // Stateless descriptor; runtime visual meshes dispose via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c6_enc_stolen_tax_chest: Object.freeze({ mod: _p2Mod0, vs: 0.012, span: Object.freeze([70, 46, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.408, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.408, y: 0.516, z: 0.24 }) }) }),
  c6_enc_old_well_rumble: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([108, 122, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -0.412, y: 0.0, z: -0.408 }), max: Object.freeze({ x: 0.412, y: 0.944, z: 0.408 }) }), kineticParts: [] }),
  c6_enc_fog_guide_lantern: Object.freeze({ mod: _p45Mod0, vs: 0.02, span: Object.freeze([48, 108, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.36, y: 0.0, z: -0.29 }), max: Object.freeze({ x: 0.36, y: 2.1, z: 0.29 }) }) }),
  c6_enc_abandoned_watchtower: Object.freeze({ mod: _p6aMod0, vs: 0.04, span: Object.freeze([96, 136, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.68, y: 0, z: -1.66 }), max: Object.freeze({ x: 1.68, y: 5.4, z: 1.66 }) }) }),
  c6_enc_bridge_toll_post: Object.freeze({ mod: _p6bMod0, vs: 0.024, span: Object.freeze([132, 92, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.476, y: 0, z: -0.684 }), max: Object.freeze({ x: 1.476, y: 2.16, z: 0.684 }) }) }),
  c6_enc_collapsed_mine: Object.freeze({ mod: _p6bMod1, vs: 0.024, span: Object.freeze([124, 88, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.404, y: 0, z: -0.888 }), max: Object.freeze({ x: 1.404, y: 2.04, z: 0.888 }) }) }),
  c6_enc_spilled_ale_barrels: Object.freeze({ mod: _p6aMod1, vs: 0.02, span: Object.freeze([112, 72, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0, z: -0.73 }), max: Object.freeze({ x: 0.96, y: 1.12, z: 0.73 }) }) }),
  c6_enc_lightning_charred_tree: Object.freeze({ mod: _w8aMod0, vs: 0.032, span: Object.freeze([51, 83, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.816, y: 0, z: -0.8 }), max: Object.freeze({ x: 0.816, y: 2.656, z: 0.8 }) }) }),
  c6_enc_bard_campfire: Object.freeze({ mod: _w8aMod1, vs: 0.028, span: Object.freeze([50, 26, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7, y: 0, z: -0.574 }), max: Object.freeze({ x: 0.7, y: 0.728, z: 0.574 }) }) }),
  c6_enc_blight_fissure: Object.freeze({ mod: _w8aMod2, vs: 0.028, span: Object.freeze([65, 35, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -0.91, y: 0, z: -0.77 }), max: Object.freeze({ x: 0.91, y: 0.98, z: 0.77 }) }) }),
  c6_enc_clear_beast_den: Object.freeze({ mod: _w8aMod3, vs: 0.03, span: Object.freeze([63, 32, 53]), bounds: Object.freeze({ min: Object.freeze({ x: -0.945, y: 0, z: -0.795 }), max: Object.freeze({ x: 0.945, y: 0.96, z: 0.795 }) }) }),
  c6_enc_dice_peddler_mat: Object.freeze({ mod: _w8aMod4, vs: 0.012, span: Object.freeze([92, 38, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.552, y: 0, z: -0.432 }), max: Object.freeze({ x: 0.552, y: 0.456, z: 0.432 }) }) }),
  c6_enc_river_gold_pan: Object.freeze({ mod: _w8aMod5, vs: 0.012, span: Object.freeze([89, 33, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -0.534, y: 0, z: -0.402 }), max: Object.freeze({ x: 0.534, y: 0.396, z: 0.402 }) }) }),
  c6_enc_smuggler_camp: Object.freeze({ mod: _w8aMod6, vs: 0.02, span: Object.freeze([100, 78, 75]), bounds: Object.freeze({ min: Object.freeze({ x: -1, y: 0, z: -0.75 }), max: Object.freeze({ x: 1, y: 1.56, z: 0.75 }) }) }),
  c6_enc_wandering_smith: Object.freeze({ mod: _w8aMod7, vs: 0.02, span: Object.freeze([106, 81, 59]), bounds: Object.freeze({ min: Object.freeze({ x: -1.06, y: 0, z: -0.59 }), max: Object.freeze({ x: 1.06, y: 1.62, z: 0.59 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
