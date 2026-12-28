/**
 * @file src/content/packs/fauna/faction_cult_and_pirates/index.js
 * Lore Hostile Faction Families Pack (`pack_faction_cult_and_pirates`):
 *   - 3 Cinder Abyss Cultists (`cinder_crown_cult`) for `cinder_charred_thicket` and obsidian altar camps
 *   - 3 Black Sail Pirates (`blacksail_corsair_syndicate`) for `coastal_saltmarsh_harbor` and pirate cove camps
 *
 * Pure JS (zero `three` imports), zero matte fallback, zero deprecated clip overrides
 * or duplicate high-tier variant tables. Note: uses the canonical `ArticulatedCreatureSculptBase`
 * exported by `src/registry/PolymorphicBaseClasses.js` and `POLYMORPHIC_BASE_CLASSES`.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  CINDER_CULT_ENTRIES,
  CINDER_CULT_VARIANT_MATRICES,
} from './cinderCultists.js';
import {
  BLACK_SAIL_ENTRIES,
  BLACK_SAIL_VARIANT_MATRICES,
} from './blackSailPirates.js';

export const PACK_ID = 'pack_faction_cult_and_pirates';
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
  ...CINDER_CULT_ENTRIES,
  ...BLACK_SAIL_ENTRIES,
]);

export const VARIANT_MATRICES = Object.freeze({
  ...CINDER_CULT_VARIANT_MATRICES,
  ...BLACK_SAIL_VARIANT_MATRICES,
});

export const FACTION_ROSTER_LINKS = Object.freeze({
  cfam_cinder_cult_acolyte: Object.freeze({
    faction: 'cinder_crown_cult',
    tier: 1,
    subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
    recommendedWeapons: Object.freeze(['ritual_ash_dagger', 'cinder_brazier_club']),
    aiSpecies: 'cinder_cult_acolyte',
  }),
  cfam_cinder_cult_pyromancer: Object.freeze({
    faction: 'cinder_crown_cult',
    tier: 2,
    subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
    recommendedWeapons: Object.freeze(['molten_cinder_staff', 'cinder_ember_censer']),
    aiSpecies: 'cinder_cult_pyromancer',
  }),
  cfam_cinder_cult_ash_zealot: Object.freeze({
    faction: 'cinder_crown_cult',
    tier: 3,
    subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
    recommendedWeapons: Object.freeze([
      'wpn_v16_cinder_magmacore_obsidian_greatsword',
      'obsidian_censer_flail',
    ]),
    aiSpecies: 'cinder_cult_zealot',
  }),
  cfam_blacksail_pirate_deckhand: Object.freeze({
    faction: 'blacksail_corsair_syndicate',
    tier: 1,
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'pirate_cove_camp']),
    recommendedWeapons: Object.freeze(['boarding_cutlass', 'marlinspike_dagger']),
    aiSpecies: 'blacksail_deckhand',
  }),
  cfam_blacksail_pirate_gunner: Object.freeze({
    faction: 'blacksail_corsair_syndicate',
    tier: 2,
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'pirate_cove_camp']),
    recommendedWeapons: Object.freeze(['deck_blunderbuss', 'flintlock_pistol', 'boarding_axe']),
    aiSpecies: 'blacksail_gunner',
  }),
  cfam_blacksail_pirate_captain: Object.freeze({
    faction: 'blacksail_corsair_syndicate',
    tier: 3,
    subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'pirate_cove_camp']),
    recommendedWeapons: Object.freeze([
      'wpn_v16_blacksail_brass_flintlock_rapier',
      'serrated_scimitar',
    ]),
    aiSpecies: 'blacksail_corsair_captain',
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
