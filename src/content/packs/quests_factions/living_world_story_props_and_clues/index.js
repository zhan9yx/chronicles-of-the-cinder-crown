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
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { JOURNEY_AND_URBAN_CLUE_ENTRIES } from './journeyAndUrbanClues.js';
import { GUILD_AND_HEARTFELT_CLUE_ENTRIES } from './guildAndHeartfeltClues.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_locked_empty_bank_casket.js';
import * as _p2Mod1 from './cul_p2_orphanage_charity_coffer.js';
import * as _p2Mod2 from './cul_p2_unclaimed_waystation_trunk.js';
import * as _p45Mod0 from './p5r_sty_altered_red_land_deed.js';
import * as _p45Mod1 from './p5r_sty_apothecary_misdosed_vial.js';
import * as _p45Mod2 from './p5r_sty_carved_box_betrothal_band.js';
import * as _p45Mod3 from './p5r_sty_engraved_broken_watch.js';
import * as _p45Mod4 from './p5r_sty_half_shipwreck_logbook.js';
import * as _p45Mod5 from './p5r_sty_luthier_tuning_wood_fork.js';
import * as _p45Mod6 from './p5r_sty_muddy_trapdoor_key_loop.js';
import * as _p45Mod7 from './p5r_sty_ocean_safe_voyage_plaque.js';
import * as _p45Mod8 from './p5r_sty_pressed_flower_old_diary.js';
import * as _p45Mod9 from './p5r_sty_shipwright_keel_scale.js';
import * as _p45Mod10 from './p5r_sty_sisters_split_jade_pendant.js';
import * as _p45Mod11 from './p5r_sty_twin_fish_split_map.js';
import * as _p45Mod12 from './p5r_sty_veinsilver_quench_notes.js';
import * as _p45Mod13 from './p5r_sty_veteran_iron_medal_case.js';
import * as _p45Mod14 from './p5r_sty_waxdrip_cipher_parchment.js';
import * as _p6fMod0 from './p6f_c11_sty_alchemy_hazard_plaque.js';
import * as _p6fMod1 from './p6f_c11_sty_belled_stray_pigeon_cage.js';
import * as _p6fMod2 from './p6f_c11_sty_cellar_hidden_ledger.js';
import * as _p6fMod3 from './p6f_c11_sty_century_shop_heirloom_sign.js';
import * as _p6fMod4 from './p6f_c11_sty_child_crayon_treasure_map.js';
import * as _p6fMod5 from './p6f_c11_sty_faded_bounty_poster_board.js';
import * as _p6fMod6 from './p6f_c11_sty_forged_tax_copper_seal.js';
import * as _p6fMod7 from './p6f_c11_sty_horologist_gear_draft.js';
import * as _p6fMod8 from './p6f_c11_sty_lost_ale_yeast_crock.js';
import * as _p6fMod9 from './p6f_c11_sty_neighbor_truce_wine_flagon.js';
import * as _p6fMod10 from './p6f_c11_sty_nightwatch_lost_whistle.js';
import * as _p6fMod11 from './p6f_c11_sty_orchard_grafting_slate.js';
import * as _p6fMod12 from './p6f_c11_sty_pawnshop_redeem_tally.js';
import * as _p6fMod13 from './p6f_c11_sty_royal_bakery_secret_folio.js';
import * as _p6fMod14 from './p6f_c11_sty_snapped_bolt_lockpick_set.js';
import * as _p6fMod15 from './p6f_c11_sty_torn_dual_dye_formula.js';
import * as _p6fMod16 from './p6f_c11_sty_unbroken_wax_home_letter.js';
import * as _w8aMod0 from './standalone/w8_atomic_c11_sty_mud_torn_greysail_banner.js';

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

const KNOWN_ENTRY_IDS = new Set();
for (let i = 0; i < LIVING_WORLD_STORY_CLUE_ENTRIES.length; i += 1) {
  const id = LIVING_WORLD_STORY_CLUE_ENTRIES[i]?.id;
  if (typeof id !== 'string' || id.length === 0) {
    throw new TypeError(`Invalid entry id at index ${i} in ${PACK_ID}`);
  }
  if (KNOWN_ENTRY_IDS.has(id)) {
    throw new Error(`Duplicate entry id "${id}" in ${PACK_ID}`);
  }
  KNOWN_ENTRY_IDS.add(id);
}

if (!Array.isArray(DESCRIPTOR_METRICS?.rows) || DESCRIPTOR_METRICS.rows.length !== KNOWN_ENTRY_IDS.size) {
  const extraIds = Array.isArray(DESCRIPTOR_METRICS?.rows)
    ? DESCRIPTOR_METRICS.rows
        .map((row) => (row && typeof row.id === 'string' ? row.id : '<invalid>'))
        .filter((id) => !KNOWN_ENTRY_IDS.has(id))
    : [];
  throw new Error(
    `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${KNOWN_ENTRY_IDS.size}, got ${Array.isArray(DESCRIPTOR_METRICS?.rows) ? DESCRIPTOR_METRICS.rows.length : 'invalid'}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
  );
}
for (let i = 0; i < DESCRIPTOR_METRICS.rows.length; i += 1) {
  const rowId = DESCRIPTOR_METRICS.rows[i]?.id;
  if (!KNOWN_ENTRY_IDS.has(rowId)) {
    throw new Error(`Unexpected descriptorMetrics.json row id "${String(rowId)}" in ${PACK_ID}`);
  }
}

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
    let cancelScope = null;
    const instances = Object.freeze(
      LIVING_WORLD_STORY_CLUE_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (stop) stop();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      const cancel = scope.onDispose(() => {
        cancelScope = null;
        disposeLoaded();
      });
      if (typeof cancel === 'function') {
        cancelScope = cancel;
      }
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
      if (!methodName || typeof registry[methodName] !== 'function') {
        throw new TypeError(`Registry missing handler "${String(methodName)}" for "${entry.id}"`);
      }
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
  c11_sty_altered_red_land_deed: Object.freeze({ mod: _p45Mod0, vs: 0.01, span: Object.freeze([54, 18, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.23, y: 0.0, z: -0.16 }), max: Object.freeze({ x: 0.23, y: 0.09, z: 0.16 }) }) }),
  c11_sty_apothecary_misdosed_vial: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 22, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.153, y: 0.084, z: 0.099 }) }) }),
  c11_sty_carved_box_betrothal_band: Object.freeze({ mod: _p45Mod2, vs: 0.004, span: Object.freeze([54, 44, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0875, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.0875, y: 0.2, z: 0.0975 }) }) }),
  c11_sty_engraved_broken_watch: Object.freeze({ mod: _p45Mod3, vs: 0.006, span: Object.freeze([60, 28, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.162, y: 0.168, z: 0.108 }) }) }),
  c11_sty_half_shipwreck_logbook: Object.freeze({ mod: _p45Mod4, vs: 0.01, span: Object.freeze([54, 20, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.245, y: 0.0, z: -0.15 }), max: Object.freeze({ x: 0.245, y: 0.12, z: 0.15 }) }) }),
  c11_sty_luthier_tuning_wood_fork: Object.freeze({ mod: _p45Mod5, vs: 0.006, span: Object.freeze([60, 22, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.087 }), max: Object.freeze({ x: 0.156, y: 0.114, z: 0.087 }) }) }),
  c11_sty_muddy_trapdoor_key_loop: Object.freeze({ mod: _p45Mod6, vs: 0.004, span: Object.freeze([66, 26, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.145, y: 0.0, z: -0.1175 }), max: Object.freeze({ x: 0.145, y: 0.05, z: 0.1175 }) }) }),
  c11_sty_ocean_safe_voyage_plaque: Object.freeze({ mod: _p45Mod7, vs: 0.006, span: Object.freeze([58, 20, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.102 }), max: Object.freeze({ x: 0.156, y: 0.066, z: 0.102 }) }) }),
  c11_sty_pressed_flower_old_diary: Object.freeze({ mod: _p45Mod8, vs: 0.01, span: Object.freeze([54, 18, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0.0, z: -0.175 }), max: Object.freeze({ x: 0.24, y: 0.09, z: 0.175 }) }) }),
  c11_sty_shipwright_keel_scale: Object.freeze({ mod: _p45Mod9, vs: 0.006, span: Object.freeze([62, 24, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.165, y: 0.12, z: 0.099 }) }) }),
  c11_sty_sisters_split_jade_pendant: Object.freeze({ mod: _p45Mod10, vs: 0.004, span: Object.freeze([64, 22, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1225, y: 0.0, z: -0.11 }), max: Object.freeze({ x: 0.1225, y: 0.055, z: 0.11 }) }) }),
  c11_sty_twin_fish_split_map: Object.freeze({ mod: _p45Mod11, vs: 0.006, span: Object.freeze([62, 16, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.174, y: 0.036, z: 0.108 }) }) }),
  c11_sty_veinsilver_quench_notes: Object.freeze({ mod: _p45Mod12, vs: 0.01, span: Object.freeze([54, 18, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0.0, z: -0.145 }), max: Object.freeze({ x: 0.24, y: 0.12, z: 0.145 }) }) }),
  c11_sty_veteran_iron_medal_case: Object.freeze({ mod: _p45Mod13, vs: 0.004, span: Object.freeze([60, 44, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1075, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.1075, y: 0.19, z: 0.0975 }) }) }),
  c11_sty_waxdrip_cipher_parchment: Object.freeze({ mod: _p45Mod14, vs: 0.004, span: Object.freeze([68, 30, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.155, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.155, y: 0.12, z: 0.1125 }) }) }),
  c11_sty_alchemy_hazard_plaque: Object.freeze({ mod: _p6fMod0, vs: 0.014, span: Object.freeze([46, 66, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.294, y: 0, z: -0.112 }), max: Object.freeze({ x: 0.294, y: 0.91, z: 0.112 }) }) }),
  c11_sty_belled_stray_pigeon_cage: Object.freeze({ mod: _p6fMod1, vs: 0.01, span: Object.freeze([45, 64, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0, z: -0.165 }), max: Object.freeze({ x: 0.165, y: 0.64, z: 0.165 }) }) }),
  c11_sty_cellar_hidden_ledger: Object.freeze({ mod: _p6fMod2, vs: 0.008, span: Object.freeze([59, 34, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.212, y: 0, z: -0.156 }), max: Object.freeze({ x: 0.212, y: 0.192, z: 0.156 }) }) }),
  c11_sty_century_shop_heirloom_sign: Object.freeze({ mod: _p6fMod3, vs: 0.016, span: Object.freeze([64, 56, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.496, y: 0, z: -0.112 }), max: Object.freeze({ x: 0.496, y: 0.896, z: 0.112 }) }) }),
  c11_sty_child_crayon_treasure_map: Object.freeze({ mod: _p6fMod4, vs: 0.009, span: Object.freeze([56, 24, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2295, y: 0, z: -0.1485 }), max: Object.freeze({ x: 0.2295, y: 0.135, z: 0.1485 }) }) }),
  c11_sty_faded_bounty_poster_board: Object.freeze({ mod: _p6fMod5, vs: 0.016, span: Object.freeze([75, 114, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.52, y: 0, z: -0.216 }), max: Object.freeze({ x: 0.52, y: 1.824, z: 0.216 }) }) }),
  c11_sty_forged_tax_copper_seal: Object.freeze({ mod: _p6fMod6, vs: 0.008, span: Object.freeze([55, 44, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0, z: -0.132 }), max: Object.freeze({ x: 0.204, y: 0.32, z: 0.132 }) }) }),
  c11_sty_horologist_gear_draft: Object.freeze({ mod: _p6fMod7, vs: 0.01, span: Object.freeze([54, 40, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0, z: -0.17 }), max: Object.freeze({ x: 0.24, y: 0.37, z: 0.17 }) }) }),
  c11_sty_lost_ale_yeast_crock: Object.freeze({ mod: _p6fMod8, vs: 0.011, span: Object.freeze([40, 48, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1705, y: 0, z: -0.1705 }), max: Object.freeze({ x: 0.1705, y: 0.517, z: 0.1705 }) }) }),
  c11_sty_neighbor_truce_wine_flagon: Object.freeze({ mod: _p6fMod9, vs: 0.009, span: Object.freeze([54, 40, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1845, y: 0, z: -0.1665 }), max: Object.freeze({ x: 0.1845, y: 0.351, z: 0.1665 }) }) }),
  c11_sty_nightwatch_lost_whistle: Object.freeze({ mod: _p6fMod10, vs: 0.009, span: Object.freeze([48, 24, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1755, y: 0, z: -0.1575 }), max: Object.freeze({ x: 0.1755, y: 0.207, z: 0.1575 }) }) }),
  c11_sty_orchard_grafting_slate: Object.freeze({ mod: _p6fMod11, vs: 0.011, span: Object.freeze([50, 46, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.231, y: 0, z: -0.154 }), max: Object.freeze({ x: 0.231, y: 0.506, z: 0.154 }) }) }),
  c11_sty_pawnshop_redeem_tally: Object.freeze({ mod: _p6fMod12, vs: 0.01, span: Object.freeze([56, 24, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.26, y: 0, z: -0.2 }), max: Object.freeze({ x: 0.26, y: 0.12, z: 0.2 }) }) }),
  c11_sty_royal_bakery_secret_folio: Object.freeze({ mod: _p6fMod13, vs: 0.009, span: Object.freeze([48, 32, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.18, y: 0, z: -0.153 }), max: Object.freeze({ x: 0.18, y: 0.144, z: 0.153 }) }) }),
  c11_sty_snapped_bolt_lockpick_set: Object.freeze({ mod: _p6fMod14, vs: 0.009, span: Object.freeze([54, 22, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2295, y: 0, z: -0.162 }), max: Object.freeze({ x: 0.2295, y: 0.108, z: 0.162 }) }) }),
  c11_sty_torn_dual_dye_formula: Object.freeze({ mod: _p6fMod15, vs: 0.01, span: Object.freeze([58, 22, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.28, y: 0, z: -0.21 }), max: Object.freeze({ x: 0.28, y: 0.11, z: 0.21 }) }) }),
  c11_sty_unbroken_wax_home_letter: Object.freeze({ mod: _p6fMod16, vs: 0.008, span: Object.freeze([54, 22, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.208, y: 0, z: -0.136 }), max: Object.freeze({ x: 0.208, y: 0.152, z: 0.136 }) }) }),
  c11_sty_mud_torn_greysail_banner: Object.freeze({ mod: _w8aMod0, vs: 0.028, span: Object.freeze([54, 87, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.756, y: 0, z: -0.518 }), max: Object.freeze({ x: 0.756, y: 2.436, z: 0.518 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
