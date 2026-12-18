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
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_realm_chronicle_rack.js';
import * as _p45Mod0 from './p5r_caravan_pass_casket.js';
import * as _p45Mod1 from './p5r_hundred_crafts_stele.js';
import * as _p6aMod0 from './p6a_c8_chr_charter_signing_desk.js';
import * as _p6aMod1 from './p6a_c8_chr_grain_price_board.js';
import * as _p6aMod2 from './p6a_c8_chr_harbor_customs_counter.js';
import * as _p6aMod3 from './p6a_c8_chr_pasture_charter_post.js';
import * as _p6aMod4 from './p6a_c8_chr_salt_road_milestone.js';
import * as _p6aMod5 from './p6a_c8_chr_solar_almanac_stele.js';
import * as _p6fMod0 from './p6f_c8_chr_tidal_fishery_chime.js';
import * as _p6aMod6 from './p6a_c8_chr_winery_tasting_placard.js';
import * as _p6aMod7 from './p6a_c8_chr_workshop_assay_scale.js';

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

const KNOWN_ENTRY_IDS = new Set();
for (let i = 0; i < GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES.length; i += 1) {
  const id = GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES[i]?.id;
  if (typeof id !== 'string' || id.length === 0) {
    throw new TypeError(`Invalid entry id at index ${i} in ${PACK_ID}`);
  }
  if (KNOWN_ENTRY_IDS.has(id)) {
    throw new Error(`Duplicate entry id "${id}" in ${PACK_ID}`);
  }
  KNOWN_ENTRY_IDS.add(id);
}

const NARRATIVE_ENTRY_IDS = new Set(COMMISSION_NARRATIVE_ENTRIES.map((entry) => entry.id));
const METRICS_ROWS = Object.getOwnPropertyDescriptor(DESCRIPTOR_METRICS, 'rows')?.value;
if (!Array.isArray(METRICS_ROWS) || METRICS_ROWS.length !== KNOWN_ENTRY_IDS.size) {
  const extraIds = Array.isArray(METRICS_ROWS)
    ? METRICS_ROWS.map((row) => (row && typeof row.id === 'string' ? row.id : '<invalid>')).filter(
        (id) => !KNOWN_ENTRY_IDS.has(id)
      )
    : [];
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${KNOWN_ENTRY_IDS.size}, got ${Array.isArray(METRICS_ROWS) ? METRICS_ROWS.length : 'invalid'}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}
for (let i = 0; i < METRICS_ROWS.length; i += 1) {
  const row = METRICS_ROWS[i];
  const rowId = Object.getOwnPropertyDescriptor(row, 'id')?.value;
  if (!KNOWN_ENTRY_IDS.has(rowId)) {
    throw new Error(`Unexpected descriptorMetrics.json row id "${String(rowId)}" in ${PACK_ID}`);
  }
  if (NARRATIVE_ENTRY_IDS.has(rowId)) {
    const m = Object.getOwnPropertyDescriptor(row, 'metrics')?.value;
    const b = m && Object.getOwnPropertyDescriptor(m, 'bounds')?.value;
    const bMin = b && Object.getOwnPropertyDescriptor(b, 'min')?.value;
    const bMax = b && Object.getOwnPropertyDescriptor(b, 'max')?.value;
    const zeroBounds =
      bMin &&
      bMax &&
      bMin.x === 0 &&
      bMin.y === 0 &&
      bMin.z === 0 &&
      bMax.x === 0 &&
      bMax.y === 0 &&
      bMax.z === 0;
    if (
      !zeroBounds ||
      m.declaredVertices !== 0 ||
      m.declaredPrimitives !== 0 ||
      m.declaredDrawCalls !== 0 ||
      m.voxelSizeMeters !== 0
    ) {
      throw new Error(
        `Narrative entry "${rowId}" must have zeroed bounds and metrics in ${PACK_ID} descriptorMetrics.json`
      );
    }
  }
}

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
    let cancelScope = null;

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    };

    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      try {
        const cancel = scope.onDispose(() => {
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
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES,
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
  c8_chr_charter_signing_desk: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([62, 52, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8906, y: 0, z: -0.5469 }), max: Object.freeze({ x: 0.8906, y: 1.5313, z: 0.5469 }) }) }),
  c8_chr_grain_price_board: Object.freeze({ mod: _p6aMod1, vs: 0.02, span: Object.freeze([96, 116, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.82, y: 0, z: -0.34 }), max: Object.freeze({ x: 0.82, y: 2.32, z: 0.34 }) }) }),
  c8_chr_harbor_customs_counter: Object.freeze({ mod: _p6aMod2, vs: 0.02, span: Object.freeze([116, 84, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -1.02, y: 0, z: -0.45 }), max: Object.freeze({ x: 1.02, y: 1.64, z: 0.45 }) }) }),
  c8_chr_pasture_charter_post: Object.freeze({ mod: _p6aMod3, vs: 0.03125, span: Object.freeze([54, 78, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6875, y: 0, z: -0.3906 }), max: Object.freeze({ x: 0.6875, y: 2.4063, z: 0.3906 }) }) }),
  c8_chr_salt_road_milestone: Object.freeze({ mod: _p6aMod4, vs: 0.03125, span: Object.freeze([54, 66, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6094, y: 0, z: -0.5156 }), max: Object.freeze({ x: 0.6094, y: 1.9063, z: 0.5156 }) }) }),
  c8_chr_solar_almanac_stele: Object.freeze({ mod: _p6aMod5, vs: 0.03125, span: Object.freeze([52, 82, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6719, y: 0, z: -0.5156 }), max: Object.freeze({ x: 0.6719, y: 2.5, z: 0.5156 }) }) }),
  c8_chr_tidal_fishery_chime: Object.freeze({ mod: _p6fMod0, vs: 0.014, span: Object.freeze([55, 78, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.343, y: 0, z: -0.161 }), max: Object.freeze({ x: 0.343, y: 1.092, z: 0.161 }) }) }),
  c8_chr_winery_tasting_placard: Object.freeze({ mod: _p6aMod6, vs: 0.03125, span: Object.freeze([64, 68, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8906, y: 0, z: -0.375 }), max: Object.freeze({ x: 0.8906, y: 2.0938, z: 0.375 }) }) }),
  c8_chr_workshop_assay_scale: Object.freeze({ mod: _p6aMod7, vs: 0.02, span: Object.freeze([56, 56, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.53, y: 0, z: -0.3 }), max: Object.freeze({ x: 0.53, y: 1.08, z: 0.3 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
