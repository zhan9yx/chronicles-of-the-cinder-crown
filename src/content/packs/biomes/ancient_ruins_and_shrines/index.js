/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/index.js
 * Wave 8 Track C Round C10 Isolated Lazy Asset Pack:
 * `pack_c10_ancient_ruins_and_shrines` (`domain: 'biomes'`)
 *
 * 32 Ancient Architectural Ruins, Broken Colonnades, Summit Observatories,
 * Colossus Guardians, and Folk Roadside Shrines (`c10_run_*`):
 * - Group 1 (12): Ancient Architectural Ruins & Broken Pillar Arrays
 * - Group 2 (10): Summit Observatories, Ancient Works & Colossus Guardians
 * - Group 3 (10): Folk Roadside Shrines, Prayer Pavilions & Pilgrimage Relics
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../contracts/validators.js` and local `./*.js` modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero external IP names.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { RUIN_PALETTE, countUnsupportedFloatingVoxels } from './ruinVoxelEngine.js';
import { ANCIENT_RUIN_AND_COLONNADE_ENTRIES } from './ancientRuinsAndColonnades.js';
import { COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES } from './colossiObservatoriesAndShrines.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3s2Mod0 from './p3b_c10_run_castle_turret_ruin.js';
import * as _p3s2Mod1 from './p3b_c10_run_dwarven_furnace_ruin.js';
import * as _p3s2Mod2 from './p3b_c10_run_moss_roof_prayer_pavilion.js';
import * as _p3s2Mod3 from './p3b_c10_run_rusted_winch_gatehouse.js';
import * as _p3s2Mod4 from './p3b_c10_run_summit_brass_observatory.js';
import * as _p3s2Mod5 from './p3b_c10_run_sunken_stairwell_mouth.js';
import * as _p3s2Mod6 from './p3b_c10_run_vine_broken_belfry.js';
import * as _p45Mod0 from './p5r_run_bluestone_fruit_altar.js';
import * as _p45Mod1 from './p5r_run_crossroad_windward_stele.js';
import * as _p45Mod2 from './p5r_run_forester_antler_shrine.js';
import * as _p45Mod3 from './p4s2_half_collapsed_cloister.js';
import * as _p45Mod4 from './p5r_run_pearl_diver_shell_shrine.js';
import * as _p45Mod5 from './p5r_run_roadside_earth_shrine.js';
import * as _p45Mod6 from './p5r_run_stone_hand_brazier.js';
import * as _p45Mod7 from './p5r_run_traveler_prayer_cairn.js';
import * as _p45Mod8 from './p5r_run_weathered_saint_statue.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c10_run_abandoned_minecart_track.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c10_run_ancient_aqueduct_pier.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c10_run_ancient_theater_tiers.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c10_run_broken_checker_pavement.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c10_run_broken_pillar_colonnade.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c10_run_coastal_beacon_stump.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c10_run_cracked_mosaic_court.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c10_run_fallen_sword_obelisk.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c10_run_giant_sundial_monolith_arc.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c10_run_half_sunken_stone_gate.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c10_run_headless_shield_colossus.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c10_run_mossy_sacred_altar.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c10_run_weathered_relief_wall.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c10_run_winged_lion_guardian.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_run_red_ribbon_wishing_stone.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_run_spring_bamboo_water_basin.js';
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'biomes';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'BiomeAndLandformBase',
  'ArchitecturalMassingAndDecayBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const ANCIENT_RUINS_AND_SHRINES_ENTRIES = Object.freeze([
  ...ANCIENT_RUIN_AND_COLONNADE_ENTRIES,
  ...COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES,
]);

export const entries = ANCIENT_RUINS_AND_SHRINES_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ANCIENT_RUINS_AND_SHRINES_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      ANCIENT_RUINS_AND_SHRINES_ENTRIES.map((entry) => entry.createInstance())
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
      entries: ANCIENT_RUINS_AND_SHRINES_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  RUIN_PALETTE,
  ANCIENT_RUIN_AND_COLONNADE_ENTRIES,
  COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c10_run_castle_turret_ruin: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([104, 104, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.65, y: 0.0, z: -4.0 }), max: Object.freeze({ x: 4.65, y: 8.7, z: 4.0 }) }), kineticParts: [{"node": "turret_hanging_brazier_cage", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0, 4.3, 3.6], "amplitudeRad": 0.14, "frequencyHz": 0.32, "phaseRad": 0.5, "description": "Weathered wrought-iron hanging fire-brazier cage swaying gently from the South barbican iron gallows arm."}], furnishingMeta: {"interactionSockets": [{"id": "sock_turret_portcullis_door", "kind": "door_entry", "label": "瓮城残闸南向拱门", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_turret_lookout_brazier", "kind": "hearth_light", "label": "二层残垛夜间瞭望火盆", "approachLocal": {"position": {"x": 0.6, "y": 3.4, "z": 0.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.6, "y": 3.9, "z": -0.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.6, "y": 3.4, "z": 0.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_turret_rainwater_cistern", "kind": "water_trough", "label": "西南角干砌雨水石槽", "approachLocal": {"position": {"x": -4.2, "y": 0, "z": 2.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -4.2, "y": 0.5, "z": 1.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -4.2, "y": 0, "z": 2.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_turret_relic_tablet", "kind": "relic_clue", "label": "第一纪元残堡驻军铭文碑", "approachLocal": {"position": {"x": 0, "y": 0, "z": -2.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 1, "z": -2.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": -2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_turret_watch_bench", "kind": "stone_seat", "label": "二层岗哨残石长凳", "approachLocal": {"position": {"x": 2, "y": 3.4, "z": -1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 2.6, "y": 3.8, "z": -1}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 1.8, "y": 3.4, "z": -1}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_hanging_brazier_control", "kind": "mechanism_control", "label": "瓮城悬吊铁笼火盆拉链", "part": "turret_hanging_brazier_cage", "approachLocal": {"position": {"x": 1, "y": 0, "z": 3.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 3.8, "z": 3.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1, "y": 0, "z": 4.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c10_run_dwarven_furnace_ruin: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([176, 148, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.96, y: 0.0, z: -4.68 }), max: Object.freeze({ x: 5.96, y: 10.32, z: 4.68 }) }), kineticParts: [{"node": "dwarven_furnace_blast_damper_wheel", "mode": "spin", "axis": [1, 0, 0], "pivot": [-1.68, 1.24, -1.92], "speed": 0.45}], furnishingMeta: {"interactionSockets": [{"id": "sock_furnace_ruin_front_portal", "approachLocal": {"position": {"x": -0.04, "y": 0.16, "z": 3.96}}, "contactLocal": {"position": {"x": -0.04, "y": 1.44, "z": 3}}, "exitLocal": {"position": {"x": -0.04, "y": 0.16, "z": 4.28}}}, {"id": "sock_furnace_ruin_hearth_mouth", "approachLocal": {"position": {"x": -0.04, "y": 0.16, "z": -0.2}}, "contactLocal": {"position": {"x": -0.04, "y": 0.8, "z": -1.48}}, "exitLocal": {"position": {"x": -0.04, "y": 0.16, "z": 0.28}}}, {"id": "sock_furnace_ruin_damper_wheel", "approachLocal": {"position": {"x": -2.28, "y": 0.16, "z": -1.32}}, "contactLocal": {"position": {"x": -1.68, "y": 1.24, "z": -1.92}}, "exitLocal": {"position": {"x": -2.44, "y": 0.16, "z": -0.84}}, "part": "dwarven_furnace_blast_damper_wheel"}, {"id": "sock_furnace_ruin_quench_trough", "approachLocal": {"position": {"x": 2.92, "y": 0.16, "z": 2.36}}, "contactLocal": {"position": {"x": 2.92, "y": 0.64, "z": 1.48}}, "exitLocal": {"position": {"x": 2.92, "y": 0.16, "z": 2.6}}}, {"id": "sock_furnace_ruin_rune_stele", "approachLocal": {"position": {"x": 2.04, "y": 0.16, "z": 4.12}}, "contactLocal": {"position": {"x": 1.72, "y": 1.6, "z": 3.48}}, "exitLocal": {"position": {"x": 2.04, "y": 0.16, "z": 4.36}}}]} }),
  c10_run_moss_roof_prayer_pavilion: Object.freeze({ mod: _p3s2Mod2, vs: 0.08, span: Object.freeze([124, 104, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -4.28, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 4.28, y: 8.08, z: 4.16 }) }), kineticParts: [], furnishingMeta: {"entryId": "c10_run_moss_roof_prayer_pavilion", "stories": 1, "floors": 1, "isPureEmptyShell": true, "interactionSockets": [{"id": "sock_pavilion_south_arch", "kind": "door", "label": "步入苔顶祈福亭南向石拱", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.04}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.08}, "yaw": 3.141592653589793}}, {"id": "sock_pavilion_north_arch", "kind": "door", "label": "穿行苔顶祈福亭北向石拱", "approachLocal": {"position": {"x": 0, "y": 0, "z": -4}, "yaw": 0}, "contactLocal": {"position": {"x": 0, "y": 0, "z": -3.04}, "yaw": 0}, "exitLocal": {"position": {"x": 0, "y": 0, "z": -2.08}, "yaw": 0}}, {"id": "sock_ema_prayer_plaque_rack", "kind": "text", "label": "阅读檐下手写木祈愿牌架", "approachLocal": {"position": {"x": 1.92, "y": 0, "z": 3.84}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 1.92, "y": 1.4, "z": 3.2}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 1.92, "y": 0, "z": 4.08}, "yaw": 0}}, {"id": "sock_wayfarer_rest_bench", "kind": "seat", "label": "在林间祈福亭石木长凳歇脚", "approachLocal": {"position": {"x": -2.08, "y": 0, "z": 4.32}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": -2.08, "y": 0.48, "z": 3.76}, "yaw": 0}, "exitLocal": {"position": {"x": -2.08, "y": 0, "z": 4.48}, "yaw": 0}}, {"id": "sock_shrine_prayer_station", "kind": "station", "label": "在祈福亭内悬挂木牌并静心祈愿", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.64}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 0.96}, "yaw": 0}}, {"id": "sock_ablution_stone_basin", "kind": "water", "label": "在东侧石凿净手槽净手礼敬", "approachLocal": {"position": {"x": 3.84, "y": 0, "z": 1.6}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 3.84, "y": 0.85, "z": 0.96}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 3.84, "y": 0, "z": 1.92}, "yaw": 0}}]} }),
  c10_run_rusted_winch_gatehouse: Object.freeze({ mod: _p3s2Mod3, vs: 0.1, span: Object.freeze([136, 114, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5, y: 0.0, z: -4.35 }), max: Object.freeze({ x: 5.5, y: 10.3, z: 4.35 }) }), kineticParts: [{"node": "rusted_gate_winch_drum", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 5.2, 0.9], "amplitude": 3.1416, "speed": 0.35}, {"node": "rusted_portcullis_gate", "mode": "translate", "axis": [0, 1, 0], "pivot": [0, 3.1, 3], "amplitude": 0.35, "speed": 0.45}], furnishingMeta: {"entryId": "c10_run_rusted_winch_gatehouse", "roomType": "ruined_gatehouse", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_gatehouse_south_portal", "role": "gatehouse_main_portal", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.4}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5}, "facingRad": 3.141592653589793}}, {"id": "sock_winch_drum_control", "role": "gatehouse_winch_operator", "part": "rusted_gate_winch_drum", "approachLocal": {"position": {"x": 0, "y": 4, "z": -0.1}, "facingRad": 0}, "contactLocal": {"position": {"x": 0, "y": 4, "z": 0.5}, "facingRad": 0}, "exitLocal": {"position": {"x": 0, "y": 4, "z": -0.5}, "facingRad": 0}}, {"id": "sock_portcullis_gate", "role": "gatehouse_portcullis_control", "part": "rusted_portcullis_gate", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.2}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.5}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}}, {"id": "sock_guardroom_hearth", "role": "east_tower_guard_hearth", "approachLocal": {"position": {"x": 3.4, "y": 0, "z": -0.2}, "facingRad": 1.5708}, "contactLocal": {"position": {"x": 4.2, "y": 0, "z": -0.2}, "facingRad": 1.5708}, "exitLocal": {"position": {"x": 3, "y": 0, "z": -0.2}, "facingRad": 1.5708}}]} }),
  c10_run_summit_brass_observatory: Object.freeze({ mod: _p3s2Mod4, vs: 0.08, span: Object.freeze([160, 144, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -4.48, y: 0.0, z: -4.64 }), max: Object.freeze({ x: 4.48, y: 8.48, z: 4.64 }) }), kineticParts: [{"id": "armillary_inner_ecliptic_ring", "node": "observatory_armillary_inner_ring", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 5.76, -0.64], "speedRadPerSec": 0.32}, {"id": "armillary_outer_meridian_ring", "node": "observatory_armillary_outer_ring", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 5.76, -0.64], "speedRadPerSec": -0.18}, {"id": "polar_sighting_telescope_pivot", "node": "observatory_sighting_telescope", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [-1.92, 4.32, -1.12], "amplitudeRad": 0.14, "speedRadPerSec": 0.45}], furnishingMeta: {"category": "summit_brass_observatory", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_south_vault_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 4}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.8}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.84}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.88}}, "facingDeg": 180}, {"id": "sock_armillary_inner_dial", "kind": "control", "position": {"x": 0, "y": 3.28, "z": 0.48}, "approachLocal": {"position": {"x": 0, "y": 3.28, "z": 0.88}}, "contactLocal": {"position": {"x": 0, "y": 3.28, "z": 0.4}}, "exitLocal": {"position": {"x": 0, "y": 3.28, "z": 0.88}}, "facingDeg": 180}, {"id": "sock_armillary_outer_dial", "kind": "control", "position": {"x": 1.12, "y": 3.28, "z": -0.64}, "approachLocal": {"position": {"x": 1.52, "y": 3.28, "z": -0.64}}, "contactLocal": {"position": {"x": 1.04, "y": 3.28, "z": -0.64}}, "exitLocal": {"position": {"x": 1.52, "y": 3.28, "z": -0.64}}, "facingDeg": 90}, {"id": "sock_polar_telescope", "kind": "control", "position": {"x": -1.92, "y": 3.28, "z": -0.32}, "approachLocal": {"position": {"x": -1.92, "y": 3.28, "z": 0.16}}, "contactLocal": {"position": {"x": -1.92, "y": 3.28, "z": -0.48}}, "exitLocal": {"position": {"x": -1.92, "y": 3.28, "z": 0.16}}, "facingDeg": 180}, {"id": "sock_star_chart_stele", "kind": "inspect", "position": {"x": 0, "y": 0.16, "z": 0.8}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 1.28}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 0.72}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.28}}, "facingDeg": 180}]} }),
  c10_run_sunken_stairwell_mouth: Object.freeze({ mod: _p3s2Mod5, vs: 0.1, span: Object.freeze([120, 104, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -4.55, y: 0.0, z: -4.9 }), max: Object.freeze({ x: 4.55, y: 8.7, z: 4.9 }) }), kineticParts: [{"node": "sunken_waystone_crystal", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 3.9, 4.4], "amplitude": 3.1416, "speed": 0.48}, {"node": "sunken_crypt_censer", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 6.2, -3.2], "amplitude": 0.14, "speed": 0.72}], furnishingMeta: {"entryId": "c10_run_sunken_stairwell_mouth", "roomType": "sunken_stairwell_mouth", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_crypt_south_portal", "role": "sunken_stairwell_entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.4}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.8}, "facingRad": 3.141592653589793}}, {"id": "sock_waystone_crystal", "role": "waystone_resonance_control", "part": "sunken_waystone_crystal", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.2}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.6}, "facingRad": 3.141592653589793}}, {"id": "sock_reliquary_censer", "role": "crypt_censer_control", "part": "sunken_crypt_censer", "approachLocal": {"position": {"x": 0, "y": 3.2, "z": -2.2}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 3.2, "z": -2.9}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 3.2, "z": -1.8}, "facingRad": 3.141592653589793}}, {"id": "sock_sentinel_hearth", "role": "sentinel_watch_hearth", "approachLocal": {"position": {"x": 2.8, "y": 0, "z": -2.8}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 2.8, "y": 0, "z": -3.6}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 2.8, "y": 0, "z": -2.4}, "facingRad": 3.141592653589793}}]} }),
  c10_run_vine_broken_belfry: Object.freeze({ mod: _p3s2Mod6, vs: 0.08, span: Object.freeze([148, 164, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 5.0, y: 11.28, z: 5.0 }) }), kineticParts: [{"node": "belfry_verdigris_great_bell", "mode": "hinge", "axis": [1, 0, 0], "pivot": [0, 8.56, 0], "amplitude": 0.14, "speed": 0.55}, {"node": "belfry_keeper_lantern", "mode": "hinge", "axis": [0, 0, 1], "pivot": [0, 2.8, 4], "amplitude": 0.1, "speed": 0.85}], furnishingMeta: {"interactionSockets": [{"id": "sock_belfry_south_portal", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.76}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.8}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.84}}}, {"id": "sock_belfry_north_portal", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": -4.84}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": -3.88}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": -2.92}}}, {"id": "sock_belfry_great_bell", "approachLocal": {"position": {"x": 0, "y": 2.72, "z": 0.92}}, "contactLocal": {"position": {"x": 0, "y": 3.68, "z": 0.12}}, "exitLocal": {"position": {"x": 0, "y": 2.72, "z": 1.24}}, "part": "belfry_verdigris_great_bell"}, {"id": "sock_belfry_keeper_lantern", "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.6}}, "contactLocal": {"position": {"x": 0, "y": 2.48, "z": 4}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 4.76}}, "part": "belfry_keeper_lantern"}, {"id": "sock_belfry_rainwater_trough", "approachLocal": {"position": {"x": 5.08, "y": 0.16, "z": 0}}, "contactLocal": {"position": {"x": 4.6, "y": 0.72, "z": 0}}, "exitLocal": {"position": {"x": 5.24, "y": 0.16, "z": 0}}}, {"id": "sock_belfry_fallen_bell_inscription", "approachLocal": {"position": {"x": -4.04, "y": 0.16, "z": 4.92}}, "contactLocal": {"position": {"x": -4.04, "y": 0.48, "z": 4.36}}, "exitLocal": {"position": {"x": -4.04, "y": 0.16, "z": 5.08}}}]} }),
  c10_run_bluestone_fruit_altar: Object.freeze({ mod: _p45Mod0, vs: 0.02, span: Object.freeze([64, 52, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0.0, z: -0.3 }), max: Object.freeze({ x: 0.6, y: 1.0, z: 0.3 }) }) }),
  c10_run_crossroad_windward_stele: Object.freeze({ mod: _p45Mod1, vs: 0.02, span: Object.freeze([62, 104, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.53, y: 0.0, z: -0.43 }), max: Object.freeze({ x: 0.53, y: 1.96, z: 0.43 }) }) }),
  c10_run_forester_antler_shrine: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([58, 68, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.51, y: 0.0, z: -0.41 }), max: Object.freeze({ x: 0.51, y: 1.34, z: 0.41 }) }) }),
  c10_run_half_collapsed_cloister: Object.freeze({ mod: _p45Mod3, vs: 0.1, span: Object.freeze([122, 84, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.1, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.1, y: 7.7, z: 4.2 }) }) }),
  c10_run_pearl_diver_shell_shrine: Object.freeze({ mod: _p45Mod4, vs: 0.025, span: Object.freeze([56, 62, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5625, y: 0.0, z: -0.4625 }), max: Object.freeze({ x: 0.5625, y: 1.5, z: 0.4625 }) }) }),
  c10_run_roadside_earth_shrine: Object.freeze({ mod: _p45Mod5, vs: 0.025, span: Object.freeze([48, 64, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5125, y: 0.0, z: -0.425 }), max: Object.freeze({ x: 0.5125, y: 1.55, z: 0.425 }) }) }),
  c10_run_stone_hand_brazier: Object.freeze({ mod: _p45Mod6, vs: 0.02, span: Object.freeze([68, 92, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.53, y: 0.0, z: -0.53 }), max: Object.freeze({ x: 0.53, y: 1.56, z: 0.53 }) }) }),
  c10_run_traveler_prayer_cairn: Object.freeze({ mod: _p45Mod7, vs: 0.02, span: Object.freeze([54, 72, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.44, y: 0.0, z: -0.37 }), max: Object.freeze({ x: 0.44, y: 1.42, z: 0.37 }) }) }),
  c10_run_weathered_saint_statue: Object.freeze({ mod: _p45Mod8, vs: 0.03, span: Object.freeze([48, 70, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.525, y: 0.0, z: -0.555 }), max: Object.freeze({ x: 0.525, y: 2.01, z: 0.555 }) }) }),
  c10_run_abandoned_minecart_track: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([81, 33, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -2.025, y: 0, z: -2.05 }), max: Object.freeze({ x: 2.025, y: 1.65, z: 2.05 }) }) }),
  c10_run_ancient_aqueduct_pier: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([84, 89, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -2.1, y: 0, z: -1.75 }), max: Object.freeze({ x: 2.1, y: 4.45, z: 1.75 }) }) }),
  c10_run_ancient_theater_tiers: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([86, 31, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -2.15, y: 0, z: -1.95 }), max: Object.freeze({ x: 2.15, y: 1.55, z: 1.95 }) }) }),
  c10_run_broken_checker_pavement: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([80, 15, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -2, y: 0, z: -2 }), max: Object.freeze({ x: 2, y: 0.75, z: 2 }) }) }),
  c10_run_broken_pillar_colonnade: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([125, 100, 95]), bounds: Object.freeze({ min: Object.freeze({ x: -3.125, y: 0, z: -2.375 }), max: Object.freeze({ x: 3.125, y: 5, z: 2.375 }) }) }),
  c10_run_coastal_beacon_stump: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([98, 93, 101]), bounds: Object.freeze({ min: Object.freeze({ x: -2.45, y: 0, z: -2.525 }), max: Object.freeze({ x: 2.45, y: 4.65, z: 2.525 }) }) }),
  c10_run_cracked_mosaic_court: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([120, 58, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -3, y: 0, z: -3.1 }), max: Object.freeze({ x: 3, y: 2.9, z: 3.1 }) }) }),
  c10_run_fallen_sword_obelisk: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([134, 103, 134]), bounds: Object.freeze({ min: Object.freeze({ x: -3.35, y: 0, z: -3.35 }), max: Object.freeze({ x: 3.35, y: 5.15, z: 3.35 }) }) }),
  c10_run_giant_sundial_monolith_arc: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([109, 90, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.725, y: 4.5, z: 2.725 }) }) }),
  c10_run_half_sunken_stone_gate: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([105, 68, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -2.625, y: 0, z: -2.6 }), max: Object.freeze({ x: 2.625, y: 3.4, z: 2.6 }) }) }),
  c10_run_headless_shield_colossus: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([91, 105, 93]), bounds: Object.freeze({ min: Object.freeze({ x: -2.275, y: 0, z: -2.325 }), max: Object.freeze({ x: 2.275, y: 5.25, z: 2.325 }) }) }),
  c10_run_mossy_sacred_altar: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([96, 65, 95]), bounds: Object.freeze({ min: Object.freeze({ x: -2.4, y: 0, z: -2.375 }), max: Object.freeze({ x: 2.4, y: 3.25, z: 2.375 }) }) }),
  c10_run_weathered_relief_wall: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([151, 103, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -3.775, y: 0, z: -1.825 }), max: Object.freeze({ x: 3.775, y: 5.15, z: 1.825 }) }) }),
  c10_run_winged_lion_guardian: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([97, 119, 113]), bounds: Object.freeze({ min: Object.freeze({ x: -2.425, y: 0, z: -2.825 }), max: Object.freeze({ x: 2.425, y: 5.95, z: 2.825 }) }) }),
  c10_run_red_ribbon_wishing_stone: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([51, 75, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.51, y: 0, z: -0.51 }), max: Object.freeze({ x: 0.51, y: 1.5, z: 0.51 }) }) }),
  c10_run_spring_bamboo_water_basin: Object.freeze({ mod: _w8aMod1, vs: 0.016, span: Object.freeze([55, 63, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.44, y: 0, z: -0.432 }), max: Object.freeze({ x: 0.44, y: 1.008, z: 0.432 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
