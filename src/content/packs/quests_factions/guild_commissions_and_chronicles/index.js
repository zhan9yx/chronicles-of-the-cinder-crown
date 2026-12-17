/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/index.js
 * Wave 8 Round C8 Agent 10 (`pack_c8_guild_commissions_and_chronicles`) lazy-loadable
 * polymorphic asset pack (`domain: 'quests_factions'`).
 *
 * Exports 24 entries:
 * - 12 grounded 3D micro-voxel guild charter desks, chronicle racks, ticker boards,
 *   caravan pass caskets, workshop assay scales & steles (`prop` & `relic`)
 * - 12 slow-life merchant long-term charters & craft supply multi-solution commissions
 *   (`narrative`, 3 resolution paths each with <= 13-char `labelZh`)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { COMMISSION_PROP_AND_RELIC_ENTRIES } from './commissionPropsAndRelics.js';
import { COMMISSION_NARRATIVE_ENTRIES } from './commissionNarratives.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_realm_chronicle_rack.js';
import * as _p45Mod0 from './p5r_caravan_pass_casket.js';
import * as _p45Mod1 from './p5r_hundred_crafts_stele.js';

export const PACK_ID = 'pack_c8_guild_commissions_and_chronicles';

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

export const GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES = Object.freeze([
  ...COMMISSION_PROP_AND_RELIC_ENTRIES,
  ...COMMISSION_NARRATIVE_ENTRIES,
]);

export { COMMISSION_PROP_AND_RELIC_ENTRIES, COMMISSION_NARRATIVE_ENTRIES };

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  QuestChainGraphBase: 'registerQuestChain',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
  FactionTerritoryBase: 'registerFaction',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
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
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES,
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
    for (let i = 0; i < GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES.length; i += 1) {
      const entry = GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES[i];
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
  c8_chr_realm_chronicle_rack: Object.freeze({ mod: _p2Mod0, vs: 0.015, span: Object.freeze([76, 104, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5475, y: 0.0, z: -0.255 }), max: Object.freeze({ x: 0.5475, y: 1.56, z: 0.255 }) }) }),
  c8_chr_caravan_pass_casket: Object.freeze({ mod: _p45Mod0, vs: 0.01, span: Object.freeze([54, 42, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.215, y: 0.0, z: -0.14 }), max: Object.freeze({ x: 0.215, y: 0.34, z: 0.14 }) }) }),
  c8_chr_hundred_crafts_stele: Object.freeze({ mod: _p45Mod1, vs: 0.03125, span: Object.freeze([46, 76, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6719, y: 0.0, z: -0.3906 }), max: Object.freeze({ x: 0.6719, y: 2.2813, z: 0.3906 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
