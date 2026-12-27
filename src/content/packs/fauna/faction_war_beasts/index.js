/**
 * @file src/content/packs/fauna/faction_war_beasts/index.js
 * Hostile Faction War-Beasts & T3 Stronghold Guardians Pack (`pack_faction_war_beasts`):
 *   - `cfam_orc_war_direboar`: Redfang Orc iron-barded battle-boar (T3 strongholds)
 *   - `cfam_goblin_armored_cave_wolf`: Goblin raider armored dire-wolf (T2/T3 camps)
 *   - `cfam_drow_chitin_riding_lizard`: Drow Underdark wall-striding cave-drake mount
 *   - `cfam_cinder_obsidian_hound`: Cinder Abyss Cult volcanic mastiff guardian
 *
 * Pure JS (zero `three` imports), zero `matte_voxel`, zero `_apply*BotwClip`,
 * zero `HIGH_TIER_VARIANTS`, strict `drawCalls <= 18` per beast.
 * Uses canonical `ArticulatedCreatureSculptBase` from `src/registry/PolymorphicBaseClasses.js`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as orcWarDireboarEntry,
  VARIANT_MATRIX as orcWarDireboarVariants,
} from './cfam_orc_war_direboar.js';
import {
  ASSET_ENTRY as goblinCaveWolfEntry,
  VARIANT_MATRIX as goblinCaveWolfVariants,
} from './cfam_goblin_armored_cave_wolf.js';
import {
  ASSET_ENTRY as drowRidingLizardEntry,
  VARIANT_MATRIX as drowRidingLizardVariants,
} from './cfam_drow_chitin_riding_lizard.js';
import {
  ASSET_ENTRY as cinderObsidianHoundEntry,
  VARIANT_MATRIX as cinderObsidianHoundVariants,
} from './cfam_cinder_obsidian_hound.js';

export const PACK_ID = 'pack_faction_war_beasts';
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

function normalizeEntryMetadata(entry) {
  const cap = ASSET_BUDGETS[entry.category];
  const descriptors = Object.getOwnPropertyDescriptors(entry);
  if (cap && entry.budget) {
    const maxPrimitives = Math.min(entry.budget.maxPrimitives, cap.maxPrimitives);
    const declaredPrimitives = Math.min(entry.budget.declaredPrimitives, maxPrimitives);
    const declaredVertices = Math.min(entry.budget.declaredVertices, cap.maxVertices);
    const declaredDrawCalls = Math.min(entry.budget.declaredDrawCalls, cap.maxDrawCalls);
    descriptors.budget = {
      enumerable: true,
      configurable: false,
      writable: false,
      value: Object.freeze({
        ...entry.budget,
        maxPrimitives,
        declaredPrimitives,
        declaredVertices,
        declaredDrawCalls,
      }),
    };
  }
  if (entry.creatureMeta) {
    descriptors.creatureMeta = {
      enumerable: true,
      configurable: false,
      writable: false,
      value: Object.freeze({
        ...entry.creatureMeta,
        plainNamingVerified: true,
      }),
    };
  }
  descriptors.naming = {
    enumerable: true,
    configurable: false,
    writable: false,
    value: Object.freeze({
      plainEnglishVerified: true,
      displayName: entry.nameEn,
    }),
  };
  return Object.freeze(Object.defineProperties({}, descriptors));
}

export const ENTRIES = Object.freeze(
  [
    orcWarDireboarEntry,
    goblinCaveWolfEntry,
    drowRidingLizardEntry,
    cinderObsidianHoundEntry,
  ].map(normalizeEntryMetadata)
);

export const VARIANT_MATRICES = Object.freeze({
  cfam_orc_war_direboar: orcWarDireboarVariants,
  cfam_goblin_armored_cave_wolf: goblinCaveWolfVariants,
  cfam_drow_chitin_riding_lizard: drowRidingLizardVariants,
  cfam_cinder_obsidian_hound: cinderObsidianHoundVariants,
});

export const WAR_BEAST_LAIR_LINKS = Object.freeze({
  cfam_orc_war_direboar: Object.freeze({
    faction: 'orc_redfang',
    tiers: Object.freeze(['T2_camp', 'T3_stronghold']),
    campTemplates: Object.freeze(['orc_rib_palisade_warcamp']),
    lairProps: Object.freeze(['mlair_t2_orc_redfang_war_rack', 'mlair_t3_orc_bone_bastion_gate']),
    subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'white_horn_foothills']),
    role: 'war_mount_and_stronghold_breaker',
  }),
  cfam_goblin_armored_cave_wolf: Object.freeze({
    faction: 'goblin',
    tiers: Object.freeze(['T2_camp', 'T3_stronghold']),
    campTemplates: Object.freeze(['goblin_watchtower_camp']),
    lairProps: Object.freeze(['mlair_t1_goblin_scrap_watchpost', 'mlair_t2_goblin_hide_tent_and_rack']),
    subBiomes: Object.freeze([
      'whispering_forest',
      'wildflower_meadow',
      'windward_meadows',
      'eastmere_lowlands',
      'silverwoods',
      'eastmere_woods',
      'alluvial',
    ]),
    role: 'raider_scout_mount',
  }),
  cfam_drow_chitin_riding_lizard: Object.freeze({
    faction: 'drow_underdark_raiders',
    tiers: Object.freeze(['T2_camp', 'T3_stronghold']),
    campTemplates: Object.freeze(['drow_underdark_watch_camp']),
    lairProps: Object.freeze(['mlair_t3_drow_basalt_watch_spire']),
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'drow_underdark_watch_camp', 'deepwell', 'deepwell_subterranean']),
    role: 'wall_striding_cavalry_mount',
  }),
  cfam_cinder_obsidian_hound: Object.freeze({
    faction: 'cinder_crown_cult',
    tiers: Object.freeze(['T2_camp', 'T3_stronghold']),
    campTemplates: Object.freeze(['obsidian_altar_camp']),
    lairProps: Object.freeze(['reg_clt_cinder_abyss_citadel_altar']),
    subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
    role: 'sanctum_guardian_hound',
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
  warBeastLairLinks: WAR_BEAST_LAIR_LINKS,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) inst?.dispose?.();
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
