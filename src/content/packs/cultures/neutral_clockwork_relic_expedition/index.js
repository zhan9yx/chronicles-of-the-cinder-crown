/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/index.js
 * Track C3-09 Lazy Cultural Asset Pack: `pack_c3_culture_clockwork_relic_expedition`
 * Domain: `cultures`
 * Polity: `neutral_clockwork_relic_expedition` (发条遗迹考工学会)
 *
 * Exports 12 cross-category cultural micro-voxel assets:
 *   1-2. 2 Buildings (`ArchitecturalMassingAndDecayBase`, `T_junction` & `turret_gable`)
 *   3-4. 2 Interior Furnishings (`PlaceableInteriorFurnishingBase`, 3x1 workbench & 2x1 vitrine)
 *   5-6. 2 Cultural Garments (`IsekaiRelicAndGuildArtifactBase`, `upper_outfit` & `waist_ornament`)
 *   7-8. 2 Artificer Weapon & Instrument (`IsekaiRelicAndGuildArtifactBase`, crossbow & portative organ)
 *   9-10. 2 Tea-Break Culinary Dishes (`MonsterCulinaryIngredientAndDishBase`, siphon coffee & beef pie)
 *   11-12. 1 Clockwork Survey Automaton (`ArticulatedCreatureSculptBase`, AC 17) & 1 S-Rank Relic (`IsekaiRelicAndGuildArtifactBase`)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ARCHITECTURE_ENTRIES,
  FURNISHING_ENTRIES,
  CULINARY_ENTRIES,
} from './architectureAndLiving.js';
import {
  ClockworkCulturalArtifact,
  ClockworkConstructSculpt,
  GARMENT_ENTRIES,
  WEAPON_AND_INSTRUMENT_ENTRIES,
  AUTOMATON_AND_RELIC_ENTRIES,
} from './gearAutomatonAndRelics.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c3_cw_furn_relic_specimen_glass_vitrine.js';
import * as _p3Mod0 from './p3w_inst_brass_reed_portative_organ.js';
import * as _p3Mod1 from './p3f_ruin_clockwork_survey_automaton.js';
import * as _p3Mod2 from './p3w_wep_ratchet_repeating_heavy_crossbow.js';

export {
  ARCHITECTURE_ENTRIES,
  FURNISHING_ENTRIES,
  CULINARY_ENTRIES,
  ClockworkCulturalArtifact,
  ClockworkConstructSculpt,
  GARMENT_ENTRIES,
  WEAPON_AND_INSTRUMENT_ENTRIES,
  AUTOMATON_AND_RELIC_ENTRIES,
};

const ALL_ENTRIES = Object.freeze([
  ...ARCHITECTURE_ENTRIES,
  ...FURNISHING_ENTRIES,
  ...GARMENT_ENTRIES,
  ...WEAPON_AND_INSTRUMENT_ENTRIES,
  ...CULINARY_ENTRIES,
  ...AUTOMATON_AND_RELIC_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c3_culture_clockwork_relic_expedition',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: Object.freeze(['neutral_clockwork_relic_expedition']),
  baseClassesUsed: Object.freeze([
    'ArchitecturalMassingAndDecayBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'ArticulatedCreatureSculptBase',
  ]),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope = null) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c3_culture_clockwork_relic_expedition',
      entries: ALL_ENTRIES,
      instances: Object.freeze(instances),
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalMassingAndDecayBase') {
        registry.registerArchitecturalMassingArchetype(inst);
      } else if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else if (entry.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
        registry.registerIsekaiRelicOrArtifact(inst);
      } else if (entry.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
        registry.registerMonsterCulinaryEntry(inst);
      } else if (entry.baseClass === 'ArticulatedCreatureSculptBase') {
        registry.registerCreatureSculpt(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_cw_furn_relic_specimen_glass_vitrine: Object.freeze({ mod: _p2Mod0, vs: 0.016, span: Object.freeze([90, 128, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.664, y: 0.0, z: -0.28 }), max: Object.freeze({ x: 0.664, y: 2.0, z: 0.28 }) }) }),
  c3_cw_inst_brass_reed_portative_organ: Object.freeze({ mod: _p3Mod0, vs: 0.006, span: Object.freeze([88, 98, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.216, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.216, y: 0.57, z: 0.135 }) }) }),
  c3_cw_mon_ruin_clockwork_survey_automaton: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -0.516, y: 0.0, z: -0.408 }), max: Object.freeze({ x: 0.516, y: 1.944, z: 0.408 }) }) }),
  c3_cw_wep_ratchet_repeating_heavy_crossbow: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([88, 44, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.332, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.332, y: 0.272, z: 0.36 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
