/**
 * @file src/content/packs/fauna/faction_drow_and_sunken_bell/index.js
 * Pure zero-Three.js lazy aggregation pack for two lore-authentic hostile factions:
 *   - Drow Underdark Raiders (3): scout, house blademaster, matron weaver
 *   - Sunken Bell Plague Order (3): penitent, censer monk, drowned warden
 *
 * Pack Contract:
 *   - `PACK_ID = 'pack_faction_drow_and_sunken_bell'`
 *   - `PACK_VERSION = '1.0.0'`
 *   - `PACK_DOMAIN = 'fauna'`
 *   - `PACK_BASE_CLASSES_USED = ['ArticulatedCreatureSculptBase']`
 *     (canonical existing base class in `src/registry/PolymorphicBaseClasses.js`).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
} from './drowBellBuilders.js';
import {
  DROW_HOUSE_BLADEMASTER_ENTRY,
  DROW_MATRON_WEAVER_ENTRY,
  DROW_RAIDER_ENTRIES,
  DROW_UNDERDARK_SCOUT_ENTRY,
} from './drowRaiders.js';
import {
  SUNKEN_BELL_CENSER_MONK_ENTRY,
  SUNKEN_BELL_DROWNED_WARDEN_ENTRY,
  SUNKEN_BELL_ENTRIES,
  SUNKEN_BELL_PENITENT_ENTRY,
} from './sunkenBellOrder.js';

export {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  NINE_CANONICAL_POLITY_IDS,
};

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

function normalizeEntryBudget(entry) {
  const cap = ASSET_BUDGETS[entry.category];
  if (!cap || !entry.budget) return entry;
  const maxPrimitives = Math.min(entry.budget.maxPrimitives, cap.maxPrimitives);
  const declaredPrimitives = Math.min(entry.budget.declaredPrimitives, maxPrimitives);
  const declaredVertices = Math.min(entry.budget.declaredVertices, cap.maxVertices);
  const declaredDrawCalls = Math.min(entry.budget.declaredDrawCalls, cap.maxDrawCalls);
  const descriptors = Object.getOwnPropertyDescriptors(entry);
  descriptors.budget = {
    enumerable: true,
    configurable: false,
    writable: false,
    value: Object.freeze({
      ...entry.budget,
      maxPrimitives,
      declaredPrimitives,
      maxVertices: cap.maxVertices,
      declaredVertices,
      maxDrawCalls: cap.maxDrawCalls,
      declaredDrawCalls,
    }),
  };
  return Object.freeze(Object.defineProperties({}, descriptors));
}

export const ENTRIES = Object.freeze(
  [...DROW_RAIDER_ENTRIES, ...SUNKEN_BELL_ENTRIES].map(normalizeEntryBudget)
);

export const VARIANT_MATRICES = Object.freeze({
  cfam_drow_underdark_scout: DROW_UNDERDARK_SCOUT_ENTRY.variantMatrix,
  cfam_drow_house_blademaster: DROW_HOUSE_BLADEMASTER_ENTRY.variantMatrix,
  cfam_drow_matron_weaver: DROW_MATRON_WEAVER_ENTRY.variantMatrix,
  cfam_sunken_bell_penitent: SUNKEN_BELL_PENITENT_ENTRY.variantMatrix,
  cfam_sunken_bell_censer_monk: SUNKEN_BELL_CENSER_MONK_ENTRY.variantMatrix,
  cfam_sunken_bell_drowned_warden: SUNKEN_BELL_DROWNED_WARDEN_ENTRY.variantMatrix,
});

export const FACTION_ROSTER_LINKS = Object.freeze({
  cfam_drow_underdark_scout: Object.freeze({
    faction: 'drow_underdark_raiders',
    tier: 1,
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'drow_underdark_watch_camp']),
    recommendedWeapons: Object.freeze([
      'mra_drow_t2_venom_curved_sabre',
      'c9_wpn_nightstalk_raven_twindaggers',
    ]),
    aiSpecies: 'drow_raider',
  }),
  cfam_drow_house_blademaster: Object.freeze({
    faction: 'drow_underdark_raiders',
    tier: 2,
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'drow_underdark_watch_camp']),
    recommendedWeapons: Object.freeze([
      'mra_drow_t2_venom_curved_sabre',
      'mra_drow_t3_spidersilk_hand_crossbow',
    ]),
    aiSpecies: 'drow_raider',
  }),
  cfam_drow_matron_weaver: Object.freeze({
    faction: 'drow_underdark_raiders',
    tier: 3,
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'drow_underdark_watch_camp']),
    recommendedWeapons: Object.freeze([
      'mra_drow_t3_spidersilk_hand_crossbow',
      'c9_wpn_verdant_hollow_rapierblade',
    ]),
    aiSpecies: 'drow_matron',
  }),
  cfam_sunken_bell_penitent: Object.freeze({
    faction: 'sunken_bell_scourge',
    tier: 1,
    subBiomes: Object.freeze(['mistfen_willow_mire', 'skeleton_sunken_crypt_camp']),
    recommendedWeapons: Object.freeze(['mra_skeleton_t1_corroded_gladius']),
    aiSpecies: 'sunken_bell_zealot',
  }),
  cfam_sunken_bell_censer_monk: Object.freeze({
    faction: 'sunken_bell_scourge',
    tier: 2,
    subBiomes: Object.freeze(['mistfen_willow_mire', 'skeleton_sunken_crypt_camp']),
    recommendedWeapons: Object.freeze([
      'mra_skeleton_t2_bellbronze_halberd',
      'c9_wpn_belltower_bronze_ramhammer',
    ]),
    aiSpecies: 'sunken_bell_zealot',
  }),
  cfam_sunken_bell_drowned_warden: Object.freeze({
    faction: 'sunken_bell_scourge',
    tier: 3,
    subBiomes: Object.freeze(['mistfen_willow_mire', 'skeleton_sunken_crypt_camp']),
    recommendedWeapons: Object.freeze([
      'mra_skeleton_t3_crypt_warden_greatsword',
      'mra_skeleton_t2_bellbronze_halberd',
    ]),
    aiSpecies: 'sunken_bell_warden',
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
  factionRosterLinks: FACTION_ROSTER_LINKS,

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
