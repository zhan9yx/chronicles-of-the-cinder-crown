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
import { PROP_ENCOUNTER_ENTRIES } from './propEncounterEntries.js';
import { NARRATIVE_ENCOUNTER_ENTRIES } from './narrativeEncounterEntries.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_stolen_tax_chest.js';
import * as _p3Mod0 from './p3a_old_well_rumble.js';
import * as _p45Mod0 from './p5p_fog_guide_lantern.js';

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
    const instances = Object.freeze(
      RANDOM_ENCOUNTER_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: RANDOM_ENCOUNTER_ENTRIES,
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
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
