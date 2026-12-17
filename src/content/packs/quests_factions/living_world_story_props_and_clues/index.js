/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/index.js
 * Wave 8 Track C Round C11 Isolated Lazy Asset Pack:
 * `pack_c11_living_world_story_props_and_clues` (`domain: 'quests_factions'`)
 *
 * 36 Multi-Branch Living-World Physical Story Props & Clue Templates (`c11_sty_*`):
 * - Every entry includes a fine 0.018m - 0.035m 3D micro-voxel physical evidence model
 *   (`bounds.min.y === 0`, >= 10 exposed colors, 6-BFS 0 floating voxels)
 * - Every entry includes `storyClueMeta` and `storyResolutionBranches` with >= 3 distinct
 *   player resolution approaches (`labelZh` < 12 chars)
 * - Every entry mounts canonical `i18nKey`, `i18nLoreKey`, and `discoveryMeta`
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../contracts/validators.js` and local `./*.js` modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero external IP names.
 * - Zero smooth Three.js primitives or smooth tokens.
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { CLUE_PALETTE, countUnsupportedFloatingVoxels } from './storyPropVoxelEngine.js';
import { JOURNEY_AND_URBAN_CLUE_ENTRIES } from './journeyAndUrbanClues.js';
import { GUILD_AND_HEARTFELT_CLUE_ENTRIES } from './guildAndHeartfeltClues.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_locked_empty_bank_casket.js';
import * as _p2Mod1 from './cul_p2_orphanage_charity_coffer.js';
import * as _p2Mod2 from './cul_p2_unclaimed_waystation_trunk.js';

export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'quests_factions';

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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'QuestChainGraphBase',
  'InterconnectedSagaThreadNodeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const LIVING_WORLD_STORY_CLUE_ENTRIES = Object.freeze([
  ...JOURNEY_AND_URBAN_CLUE_ENTRIES,
  ...GUILD_AND_HEARTFELT_CLUE_ENTRIES,
]);

export const entries = LIVING_WORLD_STORY_CLUE_ENTRIES;

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  QuestChainGraphBase: 'registerQuestChain',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: LIVING_WORLD_STORY_CLUE_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      LIVING_WORLD_STORY_CLUE_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: LIVING_WORLD_STORY_CLUE_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of LIVING_WORLD_STORY_CLUE_ENTRIES) {
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export {
  CLUE_PALETTE,
  JOURNEY_AND_URBAN_CLUE_ENTRIES,
  GUILD_AND_HEARTFELT_CLUE_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c11_sty_locked_empty_bank_casket: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([66, 36, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.174, y: 0.21, z: 0.111 }) }) }),
  c11_sty_orphanage_charity_coffer: Object.freeze({ mod: _p2Mod1, vs: 0.008, span: Object.freeze([54, 62, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.192, y: 0.0, z: -0.144 }), max: Object.freeze({ x: 0.192, y: 0.472, z: 0.144 }) }) }),
  c11_sty_unclaimed_waystation_trunk: Object.freeze({ mod: _p2Mod2, vs: 0.012, span: Object.freeze([72, 44, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.39, y: 0.0, z: -0.222 }), max: Object.freeze({ x: 0.39, y: 0.492, z: 0.222 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
