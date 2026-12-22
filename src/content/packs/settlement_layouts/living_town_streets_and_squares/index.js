/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/index.js
 * Wave 8 Round C8 Agent 2 Isolated Lazy Asset Pack:
 * pack_c8_living_town_streets_and_squares
 * 28 living town streetscape, civic plaza, dawn market stall, and neighborhood
 * smoke-and-hearth micro-scene modules.
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero Mithril, zero external IP names
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { PLAZA_AND_MARKET_SCENE_ENTRIES } from './plazaAndMarketScenes.js';
import { ALLEYWAY_CORNER_ENTRIES } from './alleywayCorners.js';
import { countUnsupportedFloatingVoxels } from './streetVoxelEngine.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c8_str_alley_clothesline_rack.js';
import * as _p2Mod1 from './at4_p2_c8_str_backalley_crate_pile.js';
import * as _p2Mod2 from './at4_p2_c8_str_dawn_veggie_stalls.js';
import * as _p2Mod3 from './at4_p2_c8_str_firewood_stack_corner.js';
import * as _p2Mod4 from './at4_p2_c8_str_pottery_wicker_stall.js';
import * as _p2Mod5 from './at4_p2_c8_str_sloped_cellar_hatch.js';
import * as _p2Mod6 from './at4_p2_c8_str_used_book_curio_stall.js';
import * as _p3Mod0 from './p3a_flatbread_soup_stall.js';
import * as _p3Mod1 from './p3a_stepped_stone_well.js';
import * as _p3s2Mod0 from './p3b_c8_str_bell_drum_platform.js';
import * as _p3s2Mod1 from './p3b_c8_str_livestock_trade_pen.js';
import * as _p3s2Mod2 from './p3b_c8_str_spice_driedfruit_arcade.js';
import * as _p3s2Mod3 from './p3b_c8_str_stone_arch_skybridge.js';
import * as _p45Mod0 from './p4s2_coach_relay_post.js';
import * as _p45Mod1 from './p5f_cobbler_tinker_rig.js';
import * as _p45Mod2 from './p5f_eave_dovecote_stand.js';
import * as _p45Mod3 from './p4s2_fishmarket_boardwalk.js';
import * as _p45Mod4 from './p4s2_fountain_plaza.js';
import * as _p45Mod5 from './p4s2_gate_bulletin_kiosk.js';
import * as _p45Mod6 from './p4s2_locust_shade_court.js';
import * as _p45Mod7 from './p5f_nightlamp_hitching_post.js';
import * as _p45Mod8 from './p4s2_nightwatch_booth.js';
import * as _p45Mod9 from './p4s2_open_smithy_shed.js';
import * as _p45Mod10 from './p4s2_open_timber_stage.js';
import * as _p6bMod0 from './p6b_c8_str_guild_crest_pillar.js';
import * as _p6bMod1 from './p6b_c8_str_sundial_shadow_altar.js';
import * as _w8aMod0 from './standalone/w8_atomic_c8_str_wallbase_planter_steps.js';
import * as _w8aMod1 from './standalone/w8_atomic_c8_str_barrel_rain_gutter.js';

export const PACK_ID = 'pack_c8_living_town_streets_and_squares';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'kingdom_greyharbor_south',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'SettlementLayoutPlannerBase',
  'ArchitecturalBuildingBase',
  'PlaceableInteriorFurnishingBase',
]);

export const LIVING_TOWN_STREET_ENTRIES = Object.freeze([
  ...PLAZA_AND_MARKET_SCENE_ENTRIES,
  ...ALLEYWAY_CORNER_ENTRIES,
]);

export const entries = LIVING_TOWN_STREET_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: LIVING_TOWN_STREET_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      LIVING_TOWN_STREET_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: LIVING_TOWN_STREET_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  PLAZA_AND_MARKET_SCENE_ENTRIES,
  ALLEYWAY_CORNER_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c8_str_alley_clothesline_rack: Object.freeze({ mod: _p2Mod0, vs: 0.018, span: Object.freeze([112, 104, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.945, y: 0.0, z: -0.369 }), max: Object.freeze({ x: 0.945, y: 1.728, z: 0.369 }) }) }),
  c8_str_backalley_crate_pile: Object.freeze({ mod: _p2Mod1, vs: 0.017, span: Object.freeze([112, 72, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8925, y: 0.0, z: -0.5695 }), max: Object.freeze({ x: 0.8925, y: 1.173, z: 0.5695 }) }) }),
  c8_str_dawn_veggie_stalls: Object.freeze({ mod: _p2Mod2, vs: 0.018, span: Object.freeze([122, 116, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.008, y: 0.0, z: -0.513 }), max: Object.freeze({ x: 1.008, y: 2.034, z: 0.513 }) }) }),
  c8_str_firewood_stack_corner: Object.freeze({ mod: _p2Mod3, vs: 0.018, span: Object.freeze([104, 92, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.873, y: 0.0, z: -0.414 }), max: Object.freeze({ x: 0.873, y: 1.638, z: 0.414 }) }) }),
  c8_str_pottery_wicker_stall: Object.freeze({ mod: _p2Mod4, vs: 0.018, span: Object.freeze([112, 112, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.909, y: 0.0, z: -0.486 }), max: Object.freeze({ x: 0.909, y: 1.98, z: 0.486 }) }) }),
  c8_str_sloped_cellar_hatch: Object.freeze({ mod: _p2Mod5, vs: 0.017, span: Object.freeze([112, 54, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8585, y: 0.0, z: -0.7225 }), max: Object.freeze({ x: 0.8585, y: 0.799, z: 0.7225 }) }) }),
  c8_str_used_book_curio_stall: Object.freeze({ mod: _p2Mod6, vs: 0.019, span: Object.freeze([104, 114, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9405, y: 0.0, z: -0.399 }), max: Object.freeze({ x: 0.9405, y: 2.128, z: 0.399 }) }) }),
  c8_str_flatbread_soup_stall: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([124, 132, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.19, y: 0.0, z: -0.84 }), max: Object.freeze({ x: 1.19, y: 2.56, z: 0.84 }) }), kineticParts: [] }),
  c8_str_stepped_stone_well: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([120, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -0.46, y: 0.0, z: -0.46 }), max: Object.freeze({ x: 0.46, y: 0.864, z: 0.46 }) }) }),
  c8_str_bell_drum_platform: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([136, 114, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.05, y: 0.0, z: -5.55 }), max: Object.freeze({ x: 6.05, y: 11.2, z: 5.55 }) }), kineticParts: [], furnishingMeta: {"style": "civic_bell_drum_platform", "storageProfile": {"kind": "timekeeper_supply_chest", "slots": 16}, "interactionSockets": [{"id": "door_south_vault_arch", "kind": "door", "label": "钟鼓台底层石拱通道", "approachLocal": {"position": {"x": 0, "y": 0.2, "z": 5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.2, "z": 4.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0.2, "z": 3.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "storage_timekeeper_supplies", "kind": "storage", "label": "司时灯油与鼓槌备品箱", "approachLocal": {"position": {"x": 1.4, "y": 0.2, "z": 1.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 2, "y": 0.7, "z": 1.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 1, "y": 0.2, "z": 1.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "station_morning_bell_ram", "kind": "station", "label": "西轩青铜晨钟撞木", "approachLocal": {"position": {"x": -2.4, "y": 3.4, "z": -1.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.4, "y": 4.5, "z": -2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.4, "y": 3.4, "z": -0.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "station_dusk_drum_cradle", "kind": "station", "label": "东轩朱漆报时巨鼓", "approachLocal": {"position": {"x": 2.4, "y": 3.4, "z": -1.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 2.4, "y": 4.5, "z": -2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 2.4, "y": 3.4, "z": -0.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "text_civic_timekeeping_stele", "kind": "text", "label": "街市晨钟暮鼓刻漏铭碑", "approachLocal": {"position": {"x": -1.4, "y": 0.2, "z": 1.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -2, "y": 1.1, "z": 1.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1, "y": 0.2, "z": 1.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "light_terrace_brazier_lanterns", "kind": "light", "label": "报时高台火盆与宫灯", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 2.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": -1.4, "y": 4.3, "z": 4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 2.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}], "props": ["twin_ceremonial_stone_stairs", "arched_timekeeper_vault", "carved_terrace_balustrade", "cast_bronze_morning_bell", "crimson_oxhide_dusk_drum", "double_tier_clay_tile_pavilion", "corner_stone_lantern_pillars", "bronze_timekeeping_braziers"]} }),
  c8_str_livestock_trade_pen: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([148, 98, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -6.45, y: 0.0, z: -4.5 }), max: Object.freeze({ x: 6.45, y: 8.9, z: 4.5 }) }), kineticParts: [{"node": "paddock_broker_scale_sign", "mode": "swing", "axis": [0, 0, 1], "speed": 1.1, "amplitude": 0.16, "pivot": [2.7, 3.1, 3.7]}, {"node": "paddock_gate_stable_lantern", "mode": "swing", "axis": [1, 0, 0], "speed": 1.35, "amplitude": 0.14, "pivot": [-1.8, 2.9, 3.7]}], furnishingMeta: {"storageProfile": {"kind": "livestock_fodder_tack_chest", "slots": 24}, "interactionSockets": [{"id": "sock_paddock_corral_gate", "approachLocal": {"position": {"x": 2.7, "y": 0, "z": 4.8}}, "contactLocal": {"position": {"x": 2.7, "y": 0, "z": 3.8}}, "exitLocal": {"position": {"x": 2.7, "y": 0, "z": 5.2}}}, {"id": "sock_livestock_appraisal_desk", "approachLocal": {"position": {"x": -2.8, "y": 0, "z": 2.6}}, "contactLocal": {"position": {"x": -2.8, "y": 0, "z": 1.8}}, "exitLocal": {"position": {"x": -2.8, "y": 0, "z": 3}}}, {"id": "sock_harness_branding_bench", "approachLocal": {"position": {"x": -2.6, "y": 0, "z": -1}}, "contactLocal": {"position": {"x": -2.6, "y": 0, "z": -1.8}}, "exitLocal": {"position": {"x": -2.6, "y": 0, "z": -0.6}}}, {"id": "sock_fodder_tack_chest", "approachLocal": {"position": {"x": -2.4, "y": 3.4, "z": -1.8}}, "contactLocal": {"position": {"x": -2.4, "y": 3.4, "z": -2.6}}, "exitLocal": {"position": {"x": -2.4, "y": 3.4, "z": -1.4}}}, {"id": "sock_broker_scale_sign", "approachLocal": {"position": {"x": 2.7, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": 2.7, "y": 2.7, "z": 3.7}}, "exitLocal": {"position": {"x": 2.7, "y": 0, "z": 5}}, "part": "paddock_broker_scale_sign"}, {"id": "sock_gate_stable_lantern", "approachLocal": {"position": {"x": -1.8, "y": 0, "z": 4.4}}, "contactLocal": {"position": {"x": -1.8, "y": 2.5, "z": 3.7}}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": 4.8}}, "part": "paddock_gate_stable_lantern"}]} }),
  c8_str_spice_driedfruit_arcade: Object.freeze({ mod: _p3s2Mod2, vs: 0.08, span: Object.freeze([152, 140, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -4.92, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 4.92, y: 9.44, z: 3.84 }) }), kineticParts: [{"node": "spice_arcade_brass_lantern", "mode": "hinge", "axis": [1, 0, 0], "pivot": [0, 2.96, 2.4], "amplitude": 0.14, "speed": 1.5}], furnishingMeta: {"storageProfile": {"kind": "chest", "slots": 16}, "interactionSockets": [{"id": "spice_arcade_shop_door_socket", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 1.28}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 0.64}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 0}}}, {"id": "spice_arcade_north_door_socket", "approachLocal": {"position": {"x": -2.56, "y": 0.16, "z": -3.84}}, "contactLocal": {"position": {"x": -2.56, "y": 0.16, "z": -3.36}}, "exitLocal": {"position": {"x": -2.56, "y": 0.16, "z": -2.72}}}, {"id": "spice_arcade_brass_lantern_socket", "part": "spice_arcade_brass_lantern", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 2.08}}, "contactLocal": {"position": {"x": 0, "y": 2.4, "z": 2.4}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.92}}}, {"id": "spice_weighing_counter_socket", "approachLocal": {"position": {"x": -1.76, "y": 0.16, "z": -0.8}}, "contactLocal": {"position": {"x": -2.24, "y": 0.16, "z": -0.8}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": -0.8}}}, {"id": "spice_burlap_storage_socket", "approachLocal": {"position": {"x": -3.04, "y": 0.16, "z": -1.92}}, "contactLocal": {"position": {"x": -3.52, "y": 0.16, "z": -2.08}}, "exitLocal": {"position": {"x": -2.88, "y": 0.16, "z": -1.92}}}, {"id": "spice_arcade_lights_socket", "approachLocal": {"position": {"x": -2.88, "y": 0.16, "z": 2.24}}, "contactLocal": {"position": {"x": -2.88, "y": 2.4, "z": 2.4}}, "exitLocal": {"position": {"x": -2.88, "y": 0.16, "z": 2.08}}}]} }),
  c8_str_stone_arch_skybridge: Object.freeze({ mod: _p3s2Mod3, vs: 0.1, span: Object.freeze([152, 114, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -6.85, y: 0.0, z: -3.45 }), max: Object.freeze({ x: 6.85, y: 10.9, z: 3.45 }) }), kineticParts: [{"node": "skybridge_vault_lantern", "mode": "swing", "axis": [1, 0, 0], "speed": 1.3, "amplitude": 0.14, "pivot": [0, 3.2, 2.6]}, {"node": "skybridge_cupola_bell", "mode": "swing", "axis": [0, 0, 1], "speed": 0.85, "amplitude": 0.22, "pivot": [0, 9.7, 0]}], furnishingMeta: {"storageProfile": {"kind": "skybridge_keeper_maintenance_chest", "slots": 20}, "interactionSockets": [{"id": "sock_skybridge_street_vault", "approachLocal": {"position": {"x": 0, "y": 0, "z": 3.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 2.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4}}}, {"id": "sock_bridge_toll_desk", "approachLocal": {"position": {"x": -3.4, "y": 0, "z": -0.8}}, "contactLocal": {"position": {"x": -4.2, "y": 0, "z": -0.8}}, "exitLocal": {"position": {"x": -3, "y": 0, "z": -0.8}}}, {"id": "sock_bridge_clockwork_bench", "approachLocal": {"position": {"x": 0, "y": 3.6, "z": -0.2}}, "contactLocal": {"position": {"x": 0, "y": 3.6, "z": -1.2}}, "exitLocal": {"position": {"x": 0, "y": 3.6, "z": 0.2}}}, {"id": "sock_skybridge_keeper_chest", "approachLocal": {"position": {"x": -4.2, "y": 0, "z": 1.2}}, "contactLocal": {"position": {"x": -5, "y": 0, "z": 1.8}}, "exitLocal": {"position": {"x": -3.8, "y": 0, "z": 0.8}}}, {"id": "sock_vault_lantern", "approachLocal": {"position": {"x": 0, "y": 0, "z": 3.4}}, "contactLocal": {"position": {"x": 0, "y": 2.8, "z": 2.6}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.8}}, "part": "skybridge_vault_lantern"}, {"id": "sock_cupola_bell", "approachLocal": {"position": {"x": 0, "y": 3.6, "z": 0}}, "contactLocal": {"position": {"x": 0, "y": 9.3, "z": 0}}, "exitLocal": {"position": {"x": 0, "y": 3.6, "z": 0.4}}, "part": "skybridge_cupola_bell"}]} }),
  c8_str_coach_relay_post: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([120, 88, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 5.8, y: 7.7, z: 5.0 }) }) }),
  c8_str_cobbler_tinker_rig: Object.freeze({ mod: _p45Mod1, vs: 0.02, span: Object.freeze([96, 88, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.81, y: 0.0, z: -0.33 }), max: Object.freeze({ x: 0.81, y: 1.66, z: 0.33 }) }) }),
  c8_str_eave_dovecote_stand: Object.freeze({ mod: _p45Mod2, vs: 0.018, span: Object.freeze([76, 148, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.54, y: 0.0, z: -0.54 }), max: Object.freeze({ x: 0.54, y: 2.466, z: 0.54 }) }) }),
  c8_str_fishmarket_boardwalk: Object.freeze({ mod: _p45Mod3, vs: 0.1, span: Object.freeze([120, 72, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -5.4, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 5.4, y: 6.1, z: 4.4 }) }) }),
  c8_str_fountain_plaza: Object.freeze({ mod: _p45Mod4, vs: 0.1, span: Object.freeze([124, 82, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -5.8 }), max: Object.freeze({ x: 5.8, y: 5.5, z: 5.8 }) }) }),
  c8_str_gate_bulletin_kiosk: Object.freeze({ mod: _p45Mod5, vs: 0.1, span: Object.freeze([96, 84, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -4.4, y: 0.0, z: -3.6 }), max: Object.freeze({ x: 4.4, y: 7.3, z: 3.6 }) }) }),
  c8_str_locust_shade_court: Object.freeze({ mod: _p45Mod6, vs: 0.1, span: Object.freeze([128, 96, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -6.2, y: 0.0, z: -5.9 }), max: Object.freeze({ x: 6.2, y: 8.6, z: 5.9 }) }) }),
  c8_str_nightlamp_hitching_post: Object.freeze({ mod: _p45Mod7, vs: 0.02, span: Object.freeze([104, 132, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.92, y: 0.0, z: -0.46 }), max: Object.freeze({ x: 0.92, y: 2.6, z: 0.46 }) }) }),
  c8_str_nightwatch_booth: Object.freeze({ mod: _p45Mod8, vs: 0.08, span: Object.freeze([112, 104, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.16, y: 0.0, z: -3.36 }), max: Object.freeze({ x: 4.16, y: 8.08, z: 3.36 }) }) }),
  c8_str_open_smithy_shed: Object.freeze({ mod: _p45Mod9, vs: 0.1, span: Object.freeze([112, 96, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.0 }), max: Object.freeze({ x: 5.2, y: 8.7, z: 4.0 }) }) }),
  c8_str_open_timber_stage: Object.freeze({ mod: _p45Mod10, vs: 0.1, span: Object.freeze([128, 96, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -6.0, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 6.0, y: 8.5, z: 4.4 }) }) }),
  c8_str_guild_crest_pillar: Object.freeze({ mod: _p6bMod0, vs: 0.007, span: Object.freeze([108, 160, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3185, y: 0, z: -0.3185 }), max: Object.freeze({ x: 0.3185, y: 1.106, z: 0.3185 }) }) }),
  c8_str_sundial_shadow_altar: Object.freeze({ mod: _p6bMod1, vs: 0.01, span: Object.freeze([100, 108, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -0.445, y: 0, z: -0.445 }), max: Object.freeze({ x: 0.445, y: 1, z: 0.445 }) }) }),
  c8_str_wallbase_planter_steps: Object.freeze({ mod: _w8aMod0, vs: 0.014, span: Object.freeze([88, 81, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.616, y: 0, z: -0.357 }), max: Object.freeze({ x: 0.616, y: 1.134, z: 0.357 }) }), interactionSockets: _w8aMod0.interactionSockets }),
  c8_str_barrel_rain_gutter: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([43, 93, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.43, y: 0, z: -0.47 }), max: Object.freeze({ x: 0.43, y: 1.86, z: 0.47 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
