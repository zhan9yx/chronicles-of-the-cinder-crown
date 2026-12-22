/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/index.js
 * Track C4-09 Lazy Cultural Asset Pack: `pack_c4_culture_clockwork_grand_orrery_foundry`
 * Domain: `cultures`
 * Polity: `neutral_clockwork_relic_expedition` (发条遗迹考工学会)
 *
 * Exports 12 cross-category cultural micro-voxel assets:
 *   1-2. 1 Grand Brass Orrery Rotunda (`ArchitecturalBuildingBase`, min.y -2.6) & 1 Leasable Tinker Shop (`LeasablePremisesArchetypeBase`, min.y -2.2, 68 GP/wk)
 *   3-4. 2 Precision Furnishings (`PlaceableInteriorFurnishingBase`, 2x1 pedal gear lathe & 2x1 punchcard archive chest)
 *   5-6. 2 Cultural Garments (`IsekaiRelicAndGuildArtifactBase`, `face_accessory` layer 3 @ 0.034m & `cloak_backpiece` layer 4 @ 0.058m)
 *   7-8. 2 Surveyor Tool & Instrument (`IsekaiRelicAndGuildArtifactBase`, telescopic halberd rod & handcrank hurdy-gurdy lute)
 *   9-10. 2 Tea-Break Culinary Dishes (`MonsterCulinaryIngredientAndDishBase`, cogwheel waffle plate & vacuum-flask Earl Grey milk tea, 1 draw call)
 *   11. 1 Tame Ferret Pocket Companion (`TameablePetArchetypeBase`, strictly plain name '白鼬', 0 raw affinity leak)
 *   12. 1 Three-Stage Decryption Quest & Cipher Box (`QuestChainGraphBase`, 《沉没古天文钟擒纵复原考》)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ROTUNDA_AND_PREMISES_ENTRIES,
  PRECISION_FURNISHING_ENTRIES,
} from './rotundaPremisesAndFurnishings.js';
import {
  OrreryCulturalArtifact,
  ATTIRE_ENTRIES,
  TOOL_AND_INSTRUMENT_ENTRIES,
  PASTRY_AND_TEA_ENTRIES,
  COMPANION_AND_QUEST_ENTRIES,
} from './attireToolsDishesAndQuest.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_handcrank_hurdy_gurdy_lute.js';
import * as _p3Mod1 from './p3f_tame_ferret_pocket_companion.js';
import * as _p3Mod2 from './p3w_wep_telescopic_surveyor_halberd_rod.js';
import * as _p3s2Mod0 from './p3b_c4_cw_bld_grand_brass_orrery_rotunda.js';
import * as _p3s2Mod1 from './p3b_c4_cw_prem_chronometer_lens_tinker_shop.js';
import * as _p45Mod0 from './p5d_cogwheel_waffle_berry_brass_plate.js';
import * as _p45Mod1 from './p5d_vacuum_flask_earl_grey_milk_tea.js';
import * as _p45Mod2 from './p5f_pedal_gear_precision_lathe.js';
import * as _p45Mod3 from './p5f_punchcard_catalog_filing_chest.js';
import * as _p6fMod0 from './p6f_c4_cw_quest_unsealing_the_sunken_chronograph.js';

export {
  ROTUNDA_AND_PREMISES_ENTRIES,
  PRECISION_FURNISHING_ENTRIES,
  OrreryCulturalArtifact,
  ATTIRE_ENTRIES,
  TOOL_AND_INSTRUMENT_ENTRIES,
  PASTRY_AND_TEA_ENTRIES,
  COMPANION_AND_QUEST_ENTRIES,
};

const ALL_ENTRIES = Object.freeze([
  ...ROTUNDA_AND_PREMISES_ENTRIES,
  ...PRECISION_FURNISHING_ENTRIES,
  ...ATTIRE_ENTRIES,
  ...TOOL_AND_INSTRUMENT_ENTRIES,
  ...PASTRY_AND_TEA_ENTRIES,
  ...COMPANION_AND_QUEST_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c4_culture_clockwork_grand_orrery_foundry',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: Object.freeze(['neutral_clockwork_relic_expedition']),
  baseClassesUsed: Object.freeze([
    'ArchitecturalBuildingBase',
    'LeasablePremisesArchetypeBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'MonsterCulinaryIngredientAndDishBase',
    'TameablePetArchetypeBase',
    'QuestChainGraphBase',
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
      packId: 'pack_c4_culture_clockwork_grand_orrery_foundry',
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
      if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      } else if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
        registry.registerLeasablePremisesArchetype(inst);
      } else if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else if (entry.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
        registry.registerIsekaiRelicOrArtifact(inst);
      } else if (entry.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
        registry.registerMonsterCulinaryEntry(inst);
      } else if (entry.baseClass === 'TameablePetArchetypeBase') {
        registry.registerTameablePetArchetype(inst);
      } else if (entry.baseClass === 'QuestChainGraphBase') {
        registry.registerQuestChain(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_cw_inst_handcrank_hurdy_gurdy_lute: Object.freeze({ mod: _p3Mod0, vs: 0.006, span: Object.freeze([124, 40, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.351, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.351, y: 0.21, z: 0.123 }) }) }),
  c4_cw_pet_tame_ferret_pocket_companion: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.105, y: 0.0, z: -0.585 }), max: Object.freeze({ x: 0.105, y: 0.34, z: 0.585 }) }) }),
  c4_cw_wep_telescopic_surveyor_halberd_rod: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([64, 236, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.196, y: 1.824, z: 0.036 }) }) }),
  c4_cw_bld_grand_brass_orrery_rotunda: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([160, 168, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -4.72, y: 0.0, z: -5.12 }), max: Object.freeze({ x: 4.72, y: 13.04, z: 5.12 }) }), kineticParts: [{"id": "orrery_inner_ring_drive", "node": "orrery_rotunda_inner_ring", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 3.92, 0], "speedRadPerSec": 0.42}, {"id": "orrery_outer_ring_drive", "node": "orrery_rotunda_outer_ring", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 5.2, 0], "speedRadPerSec": -0.26}, {"id": "cupola_meridian_finial_drive", "node": "orrery_rotunda_cupola_finial", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 12.32, 0], "speedRadPerSec": 0.35}], furnishingMeta: {"entryId": "c4_cw_bld_grand_brass_orrery_rotunda", "interactionSockets": [{"id": "sock_south_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 4.16}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.96}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 4}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 3.04}}, "facingDeg": 180}, {"id": "sock_orrery_console", "kind": "control", "position": {"x": 0, "y": 0.16, "z": 1.12}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 1.6}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 1.04}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.6}}, "facingDeg": 180}, {"id": "sock_gallery_astrolabe", "kind": "control", "position": {"x": 0, "y": 3.04, "z": -2.72}, "approachLocal": {"position": {"x": 0, "y": 3.04, "z": -2.4}}, "contactLocal": {"position": {"x": 0, "y": 3.04, "z": -2.8}}, "exitLocal": {"position": {"x": 0, "y": 3.04, "z": -2.4}}, "facingDeg": 0}, {"id": "sock_cupola_finial", "kind": "control", "position": {"x": 0, "y": 3.04, "z": 2.72}, "approachLocal": {"position": {"x": 0, "y": 3.04, "z": 2.4}}, "contactLocal": {"position": {"x": 0, "y": 3.04, "z": 2.8}}, "exitLocal": {"position": {"x": 0, "y": 3.04, "z": 2.4}}, "facingDeg": 180}, {"id": "sock_portico_plaque", "kind": "inspect", "position": {"x": -1.28, "y": 0.16, "z": 4.64}, "approachLocal": {"position": {"x": -1.28, "y": 0.16, "z": 5.12}}, "contactLocal": {"position": {"x": -1.28, "y": 0.16, "z": 4.56}}, "exitLocal": {"position": {"x": -1.28, "y": 0.16, "z": 5.12}}, "facingDeg": 180}]} }),
  c4_cw_prem_chronometer_lens_tinker_shop: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([136, 114, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 5.8, y: 10.9, z: 4.4 }) }), kineticParts: [{"node": "tinker_signboard_gear", "mode": "rotate", "axis": [0, 0, 1], "pivot": [0.5, 4.3, 4.4], "speed": 0.65, "amplitude": 3.1416, "phase": 0, "description": "南立面悬挑黄铜齿轮与时钟招牌转盘"}, {"node": "tinker_grinding_turntable", "mode": "rotate", "axis": [0, 1, 0], "pivot": [4, 1.2, -0.7], "speed": 1.35, "amplitude": 3.1416, "phase": 0.4, "description": "东翼光学玻璃房黄铜磨镜转盘"}], furnishingMeta: {"category": "leasable_horology_tinker_shop", "interactionSockets": [{"id": "sock_south_shop_portal", "label": "南立面拱形钟表铺主入口", "approachLocal": {"position": {"x": 0.5, "y": 0, "z": 4.7}}, "contactLocal": {"position": {"x": 0.5, "y": 1.2, "z": 3.9}}, "exitLocal": {"position": {"x": 0.5, "y": 0, "z": 3.1}}}, {"id": "sock_horology_repair_counter", "label": "一楼精密钟表修配柜台", "approachLocal": {"position": {"x": -0.2, "y": 0, "z": 0.7}}, "contactLocal": {"position": {"x": -0.2, "y": 1, "z": -0.1}}, "exitLocal": {"position": {"x": -0.2, "y": 0, "z": 0.9}}}, {"id": "sock_lens_workbench_2f", "label": "二楼镜片研磨与校时工作台", "approachLocal": {"position": {"x": 0.4, "y": 3.6, "z": -0.3}}, "contactLocal": {"position": {"x": 0.4, "y": 4.6, "z": -1.1}}, "exitLocal": {"position": {"x": 0.4, "y": 3.6, "z": -0.1}}}, {"id": "sock_signboard_gear_control", "label": "招牌黄铜齿轮发条开关", "part": "tinker_signboard_gear", "approachLocal": {"position": {"x": 0.5, "y": 3.6, "z": 3.3}}, "contactLocal": {"position": {"x": 0.5, "y": 4.3, "z": 4.4}}, "exitLocal": {"position": {"x": 0.5, "y": 3.6, "z": 3}}}, {"id": "sock_grinding_turntable_control", "label": "东翼光学磨镜转盘操控杆", "part": "tinker_grinding_turntable", "approachLocal": {"position": {"x": 3.3, "y": 0, "z": -0.7}}, "contactLocal": {"position": {"x": 4, "y": 1.2, "z": -0.7}}, "exitLocal": {"position": {"x": 3.1, "y": 0, "z": -0.7}}}]} }),
  c4_cw_dish_cogwheel_waffle_berry_brass_plate: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([62, 30, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.147 }), max: Object.freeze({ x: 0.147, y: 0.102, z: 0.147 }) }) }),
  c4_cw_dish_vacuum_flask_earl_grey_milk_tea: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([62, 44, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.156, y: 0.24, z: 0.096 }) }) }),
  c4_cw_furn_pedal_gear_precision_lathe: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([92, 76, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.84, y: 0.0, z: -0.33 }), max: Object.freeze({ x: 0.84, y: 1.48, z: 0.33 }) }) }),
  c4_cw_furn_punchcard_catalog_filing_chest: Object.freeze({ mod: _p45Mod3, vs: 0.016, span: Object.freeze([96, 122, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.64, y: 0.0, z: -0.336 }), max: Object.freeze({ x: 0.64, y: 1.856, z: 0.336 }) }) }),
  c4_cw_quest_unsealing_the_sunken_chronograph: Object.freeze({ mod: _p6fMod0, vs: 0.01, span: Object.freeze([54, 44, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.215, y: 0, z: -0.215 }), max: Object.freeze({ x: 0.215, y: 0.3, z: 0.215 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c4_cw_garment_oilcloth_gear_pocket_coat.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c4_cw_garment_oilcloth_gear_pocket_coat: _w10cMod0,
});
import { applyWave15bV2Pack } from '../../wardrobe/wave15b_v2/wire.js';
import * as _w15bMod0 from '../../wardrobe/wave15b_v2/c4_cw_garment_flip_loupe_artificer_monocle.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c4_cw_garment_flip_loupe_artificer_monocle: _w15bMod0,
});
export const pack = applyWave15bV2Pack(
  applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES),
  _WAVE15B_V2_OVERRIDES
);

export default pack;
