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
import * as _p3s2Mod0 from './p3b_c3_cw_bld_pendulum_chronometer_bellhouse.js';
import * as _p3s2Mod1 from './p3b_c3_cw_bld_skylight_truss_drafting_hall.js';
import * as _p45Mod0 from './p5d_expedition_tin_braised_beef_pie.js';
import * as _p45Mod1 from './p5d_siphon_copper_spiced_coffee_set.js';
import * as _p45Mod2 from './p5f_pulley_tilt_drafting_workbench.js';
import * as _p6fMod0 from './p6f_c3_cw_relic_perpetual_escapement_core.js';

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
  c3_cw_bld_pendulum_chronometer_bellhouse: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([112, 156, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.85, y: 0.0, z: -3.25 }), max: Object.freeze({ x: 4.85, y: 15.5, z: 3.25 }) }), kineticParts: [{"node": "chronometer_pendulum", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0.2, 6.4, 2.6], "amplitudeRad": 0.22, "frequencyHz": 0.5, "phaseRad": 0, "description": "Monumental bell-gold chronometer pendulum bob swinging behind the 2F South leaded sight-window."}, {"node": "chronometer_strike_bell", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0.2, 12, 0], "amplitudeRad": 0.28, "frequencyHz": 0.36, "phaseRad": 0.6, "description": "Cast bell-gold chronometer strike bell mounted on an iron headstock yoke inside the 4F arched belfry."}], furnishingMeta: {"interactionSockets": [{"id": "sock_bellhouse_front_door", "kind": "door_entry", "label": "计时钟楼南向拱门", "approachLocal": {"position": {"x": 0.2, "y": 0, "z": 3.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.2, "y": 0, "z": 2.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.2, "y": 0, "z": 2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_watchmaker_bench", "kind": "workstation", "label": "西翼精密修表校准台", "approachLocal": {"position": {"x": -3.2, "y": 0, "z": 0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -4, "y": 0.8, "z": 0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -3, "y": 0, "z": 0.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_oil_cooling_trough", "kind": "water_trough", "label": "擒纵机件淬油冷却石槽", "approachLocal": {"position": {"x": -3.1, "y": 0, "z": -0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.9, "y": 0.6, "z": -0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -3, "y": 0, "z": -0.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_chronometer_schedule", "kind": "notice_board", "label": "远征营地报时校准表", "approachLocal": {"position": {"x": -1.4, "y": 0, "z": 3.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.4, "y": 1.4, "z": 2.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.4, "y": 0, "z": 3.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_boiler_hearth", "kind": "hearth_light", "label": "东翼铆铜热力锅炉膛", "approachLocal": {"position": {"x": 3.6, "y": 0, "z": 1.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 3.6, "y": 0.6, "z": 0.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 3.6, "y": 0, "z": 1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_pendulum_control", "kind": "mechanism_control", "label": "巨型摆锤校时擒纵杆", "part": "chronometer_pendulum", "approachLocal": {"position": {"x": 0.2, "y": 3.4, "z": 1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 0.2, "y": 5, "z": 2.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 0.2, "y": 3.4, "z": 1.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_bell_strike_control", "kind": "mechanism_control", "label": "顶阁报时大铜钟拉索", "part": "chronometer_strike_bell", "approachLocal": {"position": {"x": 0.2, "y": 6.8, "z": 0.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.2, "y": 8.4, "z": 0}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.2, "y": 6.8, "z": 1.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c3_cw_bld_skylight_truss_drafting_hall: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([196, 148, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -6.84, y: 0.0, z: -4.76 }), max: Object.freeze({ x: 6.84, y: 10.8, z: 4.76 }) }), kineticParts: [{"node": "drafting_hall_escapement_gear", "mode": "spin", "axis": [1, 0, 0], "pivot": [6.8, 2.4, -0.16], "amplitude": 6.2832, "speed": 0.4}, {"node": "drafting_hall_caliper_sign", "mode": "pendulum", "axis": [1, 0, 0], "pivot": [0.96, 2.88, 4.48], "amplitude": 0.24, "speed": 0.65}, {"node": "drafting_hall_louver_vane", "mode": "spin", "axis": [0, 1, 0], "pivot": [-0.64, 9.44, -0.16], "amplitude": 6.2832, "speed": 0.5}], furnishingMeta: {"category": "clockwork_drafting_hall", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_escapement_gear", "role": "control", "label": "东翼黄铜擒纵齿轮传动轴", "at": [6.8, 1.92, -0.16], "approachLocal": {"position": {"x": 7.7, "y": 1.12, "z": -0.16}}, "contactLocal": {"position": {"x": 6.8, "y": 1.92, "z": -0.16}}, "exitLocal": {"position": {"x": 7.7, "y": 1.12, "z": -0.16}}}, {"id": "sock_caliper_sign", "role": "control", "label": "游标卡尺黄铜悬牌", "at": [0.96, 2.24, 4.48], "approachLocal": {"position": {"x": 0.96, "y": 1.44, "z": 5.38}}, "contactLocal": {"position": {"x": 0.96, "y": 2.24, "z": 4.48}}, "exitLocal": {"position": {"x": 0.96, "y": 1.44, "z": 5.38}}}, {"id": "sock_louver_vane", "role": "control", "label": "锯齿天窗顶脊风速标", "at": [-0.64, 9.44, -0.16], "approachLocal": {"position": {"x": -0.64, "y": 8.64, "z": 0.64}}, "contactLocal": {"position": {"x": -0.64, "y": 9.44, "z": -0.16}}, "exitLocal": {"position": {"x": -0.64, "y": 8.64, "z": 0.64}}}, {"id": "sock_drafting_portal", "role": "door", "label": "工程绘图厅主拱门", "at": [-0.64, 1.28, 4], "approachLocal": {"position": {"x": -0.64, "y": 0.48, "z": 5}}, "contactLocal": {"position": {"x": -0.64, "y": 1.28, "z": 4}}, "exitLocal": {"position": {"x": -0.64, "y": 0.48, "z": 5}}}, {"id": "sock_blueprint_plaque", "role": "text", "label": "发条遗迹远征队测绘规章牌", "at": [-2.4, 1.6, 4.08], "approachLocal": {"position": {"x": -2.4, "y": 0.8, "z": 4.88}}, "contactLocal": {"position": {"x": -2.4, "y": 1.6, "z": 4.08}}, "exitLocal": {"position": {"x": -2.4, "y": 0.8, "z": 4.88}}}]} }),
  c3_cw_dish_expedition_tin_braised_beef_pie: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 26, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.114 }), max: Object.freeze({ x: 0.147, y: 0.132, z: 0.114 }) }) }),
  c3_cw_dish_siphon_copper_spiced_coffee_set: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 44, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.159, y: 0.246, z: 0.099 }) }) }),
  c3_cw_furn_pulley_tilt_drafting_workbench: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([88, 96, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 0.8, y: 1.82, z: 0.48 }) }) }),
  c3_cw_relic_perpetual_escapement_core: Object.freeze({ mod: _p6fMod0, vs: 0.012, span: Object.freeze([53, 66, 53]), bounds: Object.freeze({ min: Object.freeze({ x: -0.234, y: 0, z: -0.234 }), max: Object.freeze({ x: 0.234, y: 0.792, z: 0.234 }) }) }),
});
import { applyWave17bV2Pack } from '../../wardrobe/wave17b_v2/wire.js';
import * as _w17bMod0 from '../../wardrobe/wave17b_v2/c3_cw_garment_artificer_brass_buckle_vest.js';
import * as _w17bMod1 from '../../wardrobe/wave17b_v2/c3_cw_garment_caliper_toolbelt_holster.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c3_cw_garment_artificer_brass_buckle_vest: _w17bMod0,
  c3_cw_garment_caliper_toolbelt_holster: _w17bMod1,
});
export const pack = applyWave17bV2Pack(
  applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
  _WAVE17B_V2_OVERRIDES
);

export default pack;
