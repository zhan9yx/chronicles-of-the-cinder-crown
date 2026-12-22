/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/index.js
 * Wave 8 Track C Round C10 — Subagent 6/10 (`pack_c10_roads_bridges_and_waystations`):
 * 32 Countryside & Highway Road Networks, Stream Bridges, Boardwalks, Waymarkers,
 * Roadside Tea Sheds, Caravan Campfire Laagers, Aqueducts, and Waterwheel Micro-Scenes.
 *
 * Strict isolation & hygiene:
 * - 4-level relative imports ONLY to PolymorphicBaseClasses.js and validators.js
 * - Zero Unicode emoji, zero middle-dots, zero external IP names, zero Mithril
 * - Zero smooth Three.js primitives (`usesSmoothPrimitives === false`)
 * - Zero top-level Three.js instantiations
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { BRIDGES_AND_ROADWAYS_ENTRIES as RAW_BRIDGES_AND_ROADWAYS_ENTRIES } from './bridgesAndRoadways.js';
import { WAYSTATIONS_AND_WATERWORKS_ENTRIES as RAW_WAYSTATIONS_AND_WATERWORKS_ENTRIES } from './waystationsAndWaterworks.js';
import { upgradePart1RoadwayEntry } from './mastercraftPart1.js';
import { upgradePart2RoadwayEntry } from './mastercraftPart2.js';
import { pruneAndCountFloatingRoadVoxels } from './roadWaystationVoxelEngine.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_peddler_awning_pack_stall.js';
import * as _p3Mod0 from './p3a_field_diversion_sluice.js';
import * as _p3Mod1 from './p3a_mountain_windbreak_hearth.js';
import * as _p3s2Mod0 from './p3b_c10_rdw_caravan_campfire_laager.js';
import * as _p3s2Mod1 from './p3b_c10_rdw_culvert_stone_causeway.js';
import * as _p3s2Mod2 from './p3b_c10_rdw_masonry_elevated_aqueduct.js';
import * as _p3s2Mod3 from './p3b_c10_rdw_roadwatch_timber_lookout.js';
import * as _p3s2Mod4 from './p3b_c10_rdw_stream_timber_waterwheel.js';
import * as _p45Mod0 from './p5p_birch_carved_zigzag_bridge.js';
import * as _p45Mod1 from './p4s2_bluestone_single_arch_bridge.js';
import * as _p45Mod2 from './p5p_broken_ancient_parapet.js';
import * as _p45Mod3 from './p5r_rdw_carved_granite_milestone.js';
import * as _p45Mod4 from './p4s2_cliff_cantilever_trestle.js';
import * as _p45Mod5 from './p5p_ford_stepping_stone_bridge.js';
import * as _p45Mod6 from './p4s2_fork_twinpost_wood_arch.js';
import * as _p45Mod7 from './p5p_fourway_wood_signpost.js';
import * as _p45Mod8 from './p5r_rdw_free_herbal_tea_urn.js';
import * as _p45Mod9 from './p4s2_gorge_rope_plank_bridge.js';
import * as _p45Mod10 from './p4s2_highway_relay_pavilion.js';
import * as _p45Mod11 from './p4s2_ironchain_slab_bridge.js';
import * as _p45Mod12 from './p5r_rdw_night_guide_stone_lantern.js';
import * as _p45Mod13 from './p4s2_redbrick_twin_arch_bridge.js';
import * as _p45Mod14 from './p5r_rdw_roadside_blessing_shrine.js';
import * as _p45Mod15 from './p5p_rutted_cobble_highway.js';
import * as _p45Mod16 from './p5p_shaded_traveler_bench.js';
import * as _p45Mod17 from './p4s2_thatched_roadside_teashed.js';
import * as _p45Mod18 from './p4s2_twinpier_covered_bridge.js';
import * as _p45Mod19 from './p5p_uphill_antislip_steps.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_rdw_bend_pile_boardwalk.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_rdw_border_stream_wood_barrier.js';
import * as _w8aMod2 from './standalone/w8_atomic_c10_rdw_mossy_bluestone_road.js';

export const PACK_ID = 'pack_c10_roads_bridges_and_waystations';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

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
  'SettlementLayoutPlannerBase',
  'ArchitecturalBuildingBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const BRIDGES_AND_ROADWAYS_ENTRIES = Object.freeze(
  RAW_BRIDGES_AND_ROADWAYS_ENTRIES.map(upgradePart1RoadwayEntry).map(upgradePart2RoadwayEntry)
);
export const WAYSTATIONS_AND_WATERWORKS_ENTRIES = Object.freeze(
  RAW_WAYSTATIONS_AND_WATERWORKS_ENTRIES.map(upgradePart1RoadwayEntry).map(upgradePart2RoadwayEntry)
);

export const ROADS_BRIDGES_WAYSTATIONS_ENTRIES = Object.freeze([
  ...BRIDGES_AND_ROADWAYS_ENTRIES,
  ...WAYSTATIONS_AND_WATERWORKS_ENTRIES,
]);

export const entries = ROADS_BRIDGES_WAYSTATIONS_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ROADS_BRIDGES_WAYSTATIONS_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      ROADS_BRIDGES_WAYSTATIONS_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ROADS_BRIDGES_WAYSTATIONS_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of ROADS_BRIDGES_WAYSTATIONS_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'SettlementLayoutPlannerBase') {
        registry.registerSettlementPlanner(inst);
      } else if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      } else {
        registry.registerIsekaiRelicOrArtifact(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export {
  pruneAndCountFloatingRoadVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c10_rdw_peddler_awning_pack_stall: Object.freeze({ mod: _p2Mod0, vs: 0.016, span: Object.freeze([84, 110, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.648, y: 0.0, z: -0.328 }), max: Object.freeze({ x: 0.648, y: 1.68, z: 0.328 }) }) }),
  c10_rdw_field_diversion_sluice: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([116, 96, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -0.448, y: 0.0, z: -0.384 }), max: Object.freeze({ x: 0.448, y: 0.752, z: 0.384 }) }), kineticParts: [] }),
  c10_rdw_mountain_windbreak_hearth: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([128, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0.0, z: -0.384 }), max: Object.freeze({ x: 0.48, y: 0.736, z: 0.384 }) }), kineticParts: [] }),
  c10_rdw_caravan_campfire_laager: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([128, 88, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -6.05, y: 0.0, z: -5.15 }), max: Object.freeze({ x: 6.05, y: 8.7, z: 5.15 }) }), kineticParts: [{"node": "caravan_gate_lantern", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0, 4, 4], "amplitudeRad": 0.12, "frequencyHz": 0.38, "phaseRad": 0.25, "description": "Swinging wrought-iron caravan signal lantern suspended from the South wagon-gate timber arch."}], furnishingMeta: {"interactionSockets": [{"id": "sock_laager_south_wagon_gate", "kind": "door_entry", "label": "南侧商队辕木营门通道", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_campfire_cooking_cauldron", "kind": "workstation", "label": "营心石圈三脚铁锅篝火灶", "approachLocal": {"position": {"x": 0, "y": 0, "z": 1.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.6, "z": 0.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_caravan_horse_trough", "kind": "water_trough", "label": "东侧栓马栏干雕石砌饮马槽", "approachLocal": {"position": {"x": 2.5, "y": 0, "z": 1.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 2.5, "y": 0.6, "z": 1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 2.5, "y": 0, "z": 1.7}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_laager_central_campfire", "kind": "hearth_light", "label": "营地中央石圈夜间篝火", "approachLocal": {"position": {"x": -1, "y": 0, "z": 0.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -0.4, "y": 0.4, "z": 0.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.2, "y": 0, "z": 0.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_caravan_manifest_crate", "kind": "text_lectern", "label": "西侧商队货单清点木箱台", "approachLocal": {"position": {"x": -2, "y": 0, "z": 0}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -2.7, "y": 0.8, "z": 0}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_gate_lantern_control", "kind": "mechanism_control", "label": "南营门横梁锻铁信号挂灯", "part": "caravan_gate_lantern", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 3.5, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c10_rdw_culvert_stone_causeway: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([140, 84, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -6.65, y: 0.0, z: -3.45 }), max: Object.freeze({ x: 6.65, y: 7.4, z: 3.45 }) }), kineticParts: [{"node": "causeway_toll_lantern", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0, 5.4, 0], "amplitudeRad": 0.1, "frequencyHz": 0.36, "phaseRad": 0.2, "description": "Swinging wrought-iron highway toll lantern suspended from the central causeway arch crown."}], furnishingMeta: {"interactionSockets": [{"id": "sock_causeway_toll_archway", "kind": "door_entry", "label": "堤道中央关卡石拱车行门", "approachLocal": {"position": {"x": -1.6, "y": 2.2, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 0, "y": 2.2, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 1.6, "y": 2.2, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_culvert_stream_water", "kind": "water_trough", "label": "双孔砖石涵洞过水溪道", "approachLocal": {"position": {"x": -1.2, "y": 0, "z": 3.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.2, "y": 0.5, "z": 2.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.2, "y": 0, "z": 3.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_causeway_pillar_lanterns", "kind": "hearth_light", "label": "石砌堤道夜间石柱路灯", "approachLocal": {"position": {"x": -3.2, "y": 2.2, "z": 1.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": -3.2, "y": 3.2, "z": 1.7}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": -3.2, "y": 2.2, "z": 1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_imperial_milestone_obelisk", "kind": "text_plaque", "label": "南侧官道里程方尖碑", "approachLocal": {"position": {"x": 0, "y": 2.2, "z": 1.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": 1.9}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 0, "y": 2.2, "z": 1.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_toll_lantern_control", "kind": "mechanism_control", "label": "关卡石拱中央锻铁挂灯", "part": "causeway_toll_lantern", "approachLocal": {"position": {"x": -0.8, "y": 2.2, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 0, "y": 4.9, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.8, "y": 2.2, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}]} }),
  c10_rdw_masonry_elevated_aqueduct: Object.freeze({ mod: _p3s2Mod2, vs: 0.08, span: Object.freeze([200, 128, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -7.36, y: 0.0, z: -2.56 }), max: Object.freeze({ x: 7.36, y: 9.84, z: 2.56 }) }), kineticParts: [{"id": "aqueduct_iron_sluice_gate", "node": "aqueduct_iron_sluice_gate", "kind": "slide", "axis": [0, 1, 0], "pivot": [2.88, 6.08, 0], "amplitudeM": 0.45, "speedRadPerSec": 0.9}, {"id": "sluice_winch_drum", "node": "sluice_winch_drum", "kind": "spin", "axis": [0, 0, 1], "pivot": [4.16, 3.44, 0], "speedRadPerSec": 0.6}, {"id": "tower_bronze_weathervane", "node": "tower_bronze_weathervane", "kind": "spin", "axis": [0, 1, 0], "pivot": [5.04, 9.28, 0], "speedRadPerSec": 0.4}], furnishingMeta: {"category": "masonry_elevated_aqueduct", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_sluice_tower_portal", "kind": "portal", "position": {"x": 4.8, "y": 0.16, "z": 2.24}, "approachLocal": {"position": {"x": 4.8, "y": 0.16, "z": 2.88}}, "contactLocal": {"position": {"x": 4.8, "y": 0.16, "z": 2.24}}, "exitLocal": {"position": {"x": 4.8, "y": 0.16, "z": 1.6}}, "facingDeg": 180}, {"id": "sock_sluice_gate_lever", "kind": "control", "position": {"x": 3.68, "y": 2.48, "z": 0}, "approachLocal": {"position": {"x": 4.32, "y": 2.48, "z": 0}}, "contactLocal": {"position": {"x": 3.68, "y": 2.48, "z": 0}}, "exitLocal": {"position": {"x": 4.48, "y": 2.48, "z": 0}}, "facingDeg": 270}, {"id": "sock_sluice_winch_drum", "kind": "control", "position": {"x": 4.32, "y": 2.48, "z": 0.64}, "approachLocal": {"position": {"x": 4.32, "y": 2.48, "z": 1.12}}, "contactLocal": {"position": {"x": 4.32, "y": 2.48, "z": 0.64}}, "exitLocal": {"position": {"x": 4.32, "y": 2.48, "z": 1.12}}, "facingDeg": 0}, {"id": "sock_aqueduct_flume_inspect", "kind": "water", "position": {"x": -2, "y": 2.48, "z": 1.6}, "approachLocal": {"position": {"x": -2, "y": 2.48, "z": 1.76}}, "contactLocal": {"position": {"x": -2, "y": 2.48, "z": 1.44}}, "exitLocal": {"position": {"x": -2, "y": 2.48, "z": 1.76}}, "facingDeg": 0}, {"id": "sock_tower_tool_chest", "kind": "storage", "position": {"x": 3.84, "y": 0.16, "z": 0.64}, "approachLocal": {"position": {"x": 4.32, "y": 0.16, "z": 0.64}}, "contactLocal": {"position": {"x": 3.84, "y": 0.16, "z": 0.64}}, "exitLocal": {"position": {"x": 4.48, "y": 0.16, "z": 0.64}}, "facingDeg": 270}]} }),
  c10_rdw_roadwatch_timber_lookout: Object.freeze({ mod: _p3s2Mod3, vs: 0.1, span: Object.freeze([100, 136, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -4.25, y: 0.0, z: -4.25 }), max: Object.freeze({ x: 4.25, y: 13.5, z: 4.25 }) }), kineticParts: [{"node": "signal_brass_gong", "kind": "signal_brass_gong", "mode": "rotate", "axis": [1, 0, 0], "pivot": [-2.9, 8, 3], "amplitude": 0.24, "periodSec": 3.4, "phase": 0.2}, {"node": "roadwatch_signal_vane", "kind": "roadwatch_signal_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 13, 0], "amplitude": 0.85, "periodSec": 8.2, "phase": 1.1}], furnishingMeta: {"buildingRole": "highway_timber_watchtower", "interactionSockets": [{"id": "socket_guardroom_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.2}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.4}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.6}}}, {"id": "socket_guardroom_hearth", "role": "station", "approachLocal": {"position": {"x": -1.8, "y": 0, "z": -1.6}}, "contactLocal": {"position": {"x": -2.4, "y": 0, "z": -2}}, "exitLocal": {"position": {"x": -1.4, "y": 0, "z": -1.2}}}, {"id": "socket_watch_signal_brazier", "role": "light", "approachLocal": {"position": {"x": 2, "y": 6.4, "z": 2.4}}, "contactLocal": {"position": {"x": 2.6, "y": 6.4, "z": 2.8}}, "exitLocal": {"position": {"x": 1.6, "y": 6.4, "z": 2}}}, {"id": "socket_signal_brass_gong", "role": "control", "part": "signal_brass_gong", "approachLocal": {"position": {"x": -2.2, "y": 6.4, "z": 2.6}}, "contactLocal": {"position": {"x": -2.7, "y": 6.4, "z": 2.8}}, "exitLocal": {"position": {"x": -1.8, "y": 6.4, "z": 2.2}}}, {"id": "socket_roadwatch_signal_vane", "role": "control", "part": "roadwatch_signal_vane", "approachLocal": {"position": {"x": 0, "y": 6.4, "z": 1.4}}, "contactLocal": {"position": {"x": 0, "y": 6.4, "z": 1}}, "exitLocal": {"position": {"x": 0, "y": 6.4, "z": 1.8}}}]} }),
  c10_rdw_stream_timber_waterwheel: Object.freeze({ mod: _p3s2Mod4, vs: 0.1, span: Object.freeze([128, 104, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.7, y: 0.0, z: -4.55 }), max: Object.freeze({ x: 5.7, y: 9.5, z: 4.55 }) }), kineticParts: [{"node": "stream_timber_waterwheel", "kind": "spin", "axis": [1, 0, 0], "pivot": [3, 2.6, -0.4], "angularSpeedRadPerSec": 0.9, "description": "Rotating 3.6m-diameter spoked overshot oak paddle waterwheel driven by the elevated timber flume."}], furnishingMeta: {"interactionSockets": [{"id": "sock_millhouse_south_portal", "kind": "door_entry", "label": "水车磨坊南向卸粮门廊", "approachLocal": {"position": {"x": -1.7, "y": 0, "z": 3.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.7, "y": 0, "z": 2.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.7, "y": 0, "z": 1.9}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_millstone_grinding_station", "kind": "workstation", "label": "一层水力花岗岩石磨与木齿轮箱", "approachLocal": {"position": {"x": -1.4, "y": 0, "z": -0.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -0.6, "y": 0.8, "z": -0.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.6, "y": 0, "z": -0.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_millrace_stream_water", "kind": "water_trough", "label": "东侧苔石水渠与架空木引水槽", "approachLocal": {"position": {"x": 3, "y": 0, "z": 3.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 3, "y": 0.6, "z": 3.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 3, "y": 0, "z": 4.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_millhouse_hearth_light", "kind": "hearth_light", "label": "西北石砌焙粮暖炉", "approachLocal": {"position": {"x": -2.9, "y": 0, "z": -2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.9, "y": 0.5, "z": -3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.9, "y": 0, "z": -2.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_mill_grain_ledger", "kind": "text_lectern", "label": "二层谷仓称粮与水闸记录台", "approachLocal": {"position": {"x": -0.8, "y": 3.4, "z": 0.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": -0.8, "y": 4.2, "z": 1.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": -0.8, "y": 3.4, "z": 0.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_waterwheel_sluice_control", "kind": "mechanism_control", "label": "巨型木构提水车闸门控制", "part": "stream_timber_waterwheel", "approachLocal": {"position": {"x": 2, "y": 3.4, "z": -0.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3, "y": 2.6, "z": -0.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 1.4, "y": 3.4, "z": -0.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}]} }),
  c10_rdw_birch_carved_zigzag_bridge: Object.freeze({ mod: _p45Mod0, vs: 0.04, span: Object.freeze([124, 44, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -2.48, y: 0.0, z: -1.1 }), max: Object.freeze({ x: 2.48, y: 1.68, z: 1.1 }) }) }),
  c10_rdw_bluestone_single_arch_bridge: Object.freeze({ mod: _p45Mod1, vs: 0.1, span: Object.freeze([144, 74, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -6.85, y: 0.0, z: -3.4 }), max: Object.freeze({ x: 6.85, y: 5.2, z: 3.4 }) }) }),
  c10_rdw_broken_ancient_parapet: Object.freeze({ mod: _p45Mod2, vs: 0.03125, span: Object.freeze([88, 48, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -1.25, y: 0.0, z: -0.4844 }), max: Object.freeze({ x: 1.25, y: 1.375, z: 0.4844 }) }) }),
  c10_rdw_carved_granite_milestone: Object.freeze({ mod: _p45Mod3, vs: 0.025, span: Object.freeze([40, 68, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0.0, z: -0.3125 }), max: Object.freeze({ x: 0.45, y: 1.6, z: 0.3125 }) }) }),
  c10_rdw_cliff_cantilever_trestle: Object.freeze({ mod: _p45Mod4, vs: 0.1, span: Object.freeze([148, 86, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -6.8, y: 0.0, z: -3.15 }), max: Object.freeze({ x: 6.8, y: 7.7, z: 3.15 }) }) }),
  c10_rdw_ford_stepping_stone_bridge: Object.freeze({ mod: _p45Mod5, vs: 0.04, span: Object.freeze([96, 30, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -1.8, y: 0.0, z: -0.7 }), max: Object.freeze({ x: 1.8, y: 1.04, z: 0.7 }) }) }),
  c10_rdw_fork_twinpost_wood_arch: Object.freeze({ mod: _p45Mod6, vs: 0.08, span: Object.freeze([152, 120, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -3.4 }), max: Object.freeze({ x: 5.8, y: 9.12, z: 3.4 }) }) }),
  c10_rdw_fourway_wood_signpost: Object.freeze({ mod: _p45Mod7, vs: 0.025, span: Object.freeze([64, 104, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0.0, z: -0.5875 }), max: Object.freeze({ x: 0.6, y: 2.6, z: 0.5875 }) }) }),
  c10_rdw_free_herbal_tea_urn: Object.freeze({ mod: _p45Mod8, vs: 0.02, span: Object.freeze([72, 104, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.67, y: 0.0, z: -0.55 }), max: Object.freeze({ x: 0.67, y: 2.0, z: 0.55 }) }) }),
  c10_rdw_gorge_rope_plank_bridge: Object.freeze({ mod: _p45Mod9, vs: 0.1, span: Object.freeze([148, 88, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -7.0, y: 0.0, z: -3.4 }), max: Object.freeze({ x: 7.0, y: 7.7, z: 3.4 }) }) }),
  c10_rdw_highway_relay_pavilion: Object.freeze({ mod: _p45Mod10, vs: 0.08, span: Object.freeze([144, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.48, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 5.48, y: 6.8, z: 3.84 }) }) }),
  c10_rdw_ironchain_slab_bridge: Object.freeze({ mod: _p45Mod11, vs: 0.1, span: Object.freeze([148, 84, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -7.0, y: 0.0, z: -3.2 }), max: Object.freeze({ x: 7.0, y: 7.2, z: 3.2 }) }) }),
  c10_rdw_night_guide_stone_lantern: Object.freeze({ mod: _p45Mod12, vs: 0.025, span: Object.freeze([42, 76, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4375, y: 0.0, z: -0.4375 }), max: Object.freeze({ x: 0.4375, y: 1.875, z: 0.4375 }) }) }),
  c10_rdw_redbrick_twin_arch_bridge: Object.freeze({ mod: _p45Mod13, vs: 0.1, span: Object.freeze([160, 88, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -7.6, y: 0.0, z: -3.5 }), max: Object.freeze({ x: 7.6, y: 7.8, z: 3.5 }) }) }),
  c10_rdw_roadside_blessing_shrine: Object.freeze({ mod: _p45Mod14, vs: 0.028, span: Object.freeze([52, 66, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.546, y: 0.0, z: -0.518 }), max: Object.freeze({ x: 0.546, y: 1.736, z: 0.518 }) }) }),
  c10_rdw_rutted_cobble_highway: Object.freeze({ mod: _p45Mod15, vs: 0.03, span: Object.freeze([96, 42, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.35, y: 0.0, z: -1.2 }), max: Object.freeze({ x: 1.35, y: 1.14, z: 1.2 }) }) }),
  c10_rdw_shaded_traveler_bench: Object.freeze({ mod: _p45Mod16, vs: 0.03125, span: Object.freeze([82, 82, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2031, y: 0.0, z: -0.6719 }), max: Object.freeze({ x: 1.2031, y: 2.4688, z: 0.6719 }) }) }),
  c10_rdw_thatched_roadside_teashed: Object.freeze({ mod: _p45Mod17, vs: 0.08, span: Object.freeze([152, 108, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.64, y: 0.0, z: -3.88 }), max: Object.freeze({ x: 5.64, y: 7.92, z: 3.88 }) }) }),
  c10_rdw_twinpier_covered_bridge: Object.freeze({ mod: _p45Mod18, vs: 0.1, span: Object.freeze([152, 94, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -7.2, y: 0.0, z: -3.6 }), max: Object.freeze({ x: 7.2, y: 8.8, z: 3.6 }) }) }),
  c10_rdw_uphill_antislip_steps: Object.freeze({ mod: _p45Mod19, vs: 0.035, span: Object.freeze([64, 58, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.015, y: 0.0, z: -1.1725 }), max: Object.freeze({ x: 1.015, y: 1.855, z: 1.1725 }) }) }),
  c10_rdw_bend_pile_boardwalk: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([136, 59, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.36, y: 0, z: -0.84 }), max: Object.freeze({ x: 1.36, y: 1.18, z: 0.84 }) }) }),
  c10_rdw_border_stream_wood_barrier: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([102, 66, 19]), bounds: Object.freeze({ min: Object.freeze({ x: -1.02, y: 0, z: -0.19 }), max: Object.freeze({ x: 1.02, y: 1.32, z: 0.19 }) }) }),
  c10_rdw_mossy_bluestone_road: Object.freeze({ mod: _w8aMod2, vs: 0.02, span: Object.freeze([120, 15, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0, z: -0.88 }), max: Object.freeze({ x: 1.2, y: 0.3, z: 0.88 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
