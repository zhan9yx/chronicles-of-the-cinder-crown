/**
 * @file src/content/packs/fauna/wildland_raider_specialists/index.js
 * Pure zero-Three.js lazy aggregation pack for four T3 Monster Camp Tactical
 * Role Specialists (`pack_wildland_raider_specialists`) matching the Rust
 * `ecology_ai.rs` `CampRole` tactical roster:
 *   - `cfam_goblin_bombardier_sapper` (`FireBomber`, ~1.25m, `goblin_watchtower_camp`)
 *   - `cfam_orc_war_drummer_herald` (`Drummer`, ~2.05m, `orc_rib_palisade_warcamp`)
 *   - `cfam_boarfolk_mud_shaman_elder` (`Shaman`, ~1.88m, `boarfolk_mud_stockade`)
 *   - `cfam_bandit_frost_highwayman_captain` (`Chief`, ~1.85m, `bandit_ruined_watchpost`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, 12-bone humanoid rigs
 * compatible with `creature_animator.gd`, strict canonical semantic materials
 * only, exact LOD0/LOD1 grounding (`minY === 0`), zero floating components, and
 * `drawCalls <= 18` per specialist.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as goblinSapperEntry,
  VARIANT_MATRIX as goblinSapperVariants,
} from './cfam_goblin_bombardier_sapper.js';
import {
  ASSET_ENTRY as orcDrummerEntry,
  VARIANT_MATRIX as orcDrummerVariants,
} from './cfam_orc_war_drummer_herald.js';
import {
  ASSET_ENTRY as boarfolkShamanEntry,
  VARIANT_MATRIX as boarfolkShamanVariants,
} from './cfam_boarfolk_mud_shaman_elder.js';
import {
  ASSET_ENTRY as banditCaptainEntry,
  VARIANT_MATRIX as banditCaptainVariants,
} from './cfam_bandit_frost_highwayman_captain.js';

export const PACK_ID = 'pack_wildland_raider_specialists';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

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

export const ENTRIES = Object.freeze([
  goblinSapperEntry,
  orcDrummerEntry,
  boarfolkShamanEntry,
  banditCaptainEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_goblin_bombardier_sapper: goblinSapperVariants,
  cfam_orc_war_drummer_herald: orcDrummerVariants,
  cfam_boarfolk_mud_shaman_elder: boarfolkShamanVariants,
  cfam_bandit_frost_highwayman_captain: banditCaptainVariants,
});

export const SPECIALIST_ROLE_LINKS = Object.freeze({
  cfam_goblin_bombardier_sapper: Object.freeze({
    assetId: 'cfam_goblin_bombardier_sapper',
    campRole: 'FireBomber',
    roleId: 'fire_bomber',
    faction: 'goblin_raiders',
    aiSpecies: 'goblin_bomber',
    tier: 3,
    campTemplates: Object.freeze(['goblin_watchtower_camp']),
    anchor: 'weapon_rack',
    subBiomes: Object.freeze(['whispering_forest', 'wildflower_meadow', 'eastmere_woods', 'goblin_watchtower_camp']),
    dimensionsM: Object.freeze({ width: 0.72, height: 1.25, length: 0.72 }),
  }),
  cfam_orc_war_drummer_herald: Object.freeze({
    assetId: 'cfam_orc_war_drummer_herald',
    campRole: 'Drummer',
    roleId: 'drummer',
    faction: 'orc_warband',
    aiSpecies: 'orc_drummer',
    tier: 3,
    campTemplates: Object.freeze(['orc_rib_palisade_warcamp']),
    anchor: 'bell',
    subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'orc_rib_palisade_warcamp']),
    dimensionsM: Object.freeze({ width: 1.0, height: 2.05, length: 0.96 }),
  }),
  cfam_boarfolk_mud_shaman_elder: Object.freeze({
    assetId: 'cfam_boarfolk_mud_shaman_elder',
    campRole: 'Shaman',
    roleId: 'shaman',
    faction: 'boarfolk_clan',
    aiSpecies: 'boarfolk_shaman',
    tier: 3,
    campTemplates: Object.freeze(['boarfolk_mud_stockade']),
    anchor: 'burrow_entry',
    subBiomes: Object.freeze(['marsh_fen', 'mist_marsh', 'whispering_forest', 'boarfolk_mud_stockade']),
    dimensionsM: Object.freeze({ width: 0.88, height: 1.88, length: 0.82 }),
  }),
  cfam_bandit_frost_highwayman_captain: Object.freeze({
    assetId: 'cfam_bandit_frost_highwayman_captain',
    campRole: 'Chief',
    roleId: 'chief',
    faction: 'road_bandits',
    aiSpecies: 'bandit_captain',
    tier: 3,
    campTemplates: Object.freeze(['bandit_ruined_watchpost']),
    anchor: 'loot_chest',
    subBiomes: Object.freeze(['highland_steppe', 'windward_meadows', 'wildflower_meadow', 'bandit_ruined_watchpost']),
    dimensionsM: Object.freeze({ width: 0.92, height: 1.85, length: 0.94 }),
  }),
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  specialistRoleLinks: SPECIALIST_ROLE_LINKS,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) {
        if (inst && typeof inst.dispose === 'function') inst.dispose();
      }
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry must be an object');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      const inst = entry.polymorphicInstance;
      if (typeof registry.registerCreatureSculpt === 'function') {
        registry.registerCreatureSculpt(inst);
        count += 1;
      }
    }
    return count;
  },

  dispose() {},
});

export default pack;
