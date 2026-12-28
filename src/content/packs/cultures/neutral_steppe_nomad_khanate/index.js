/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/index.js
 * Track C C3-05 Lazy-Loadable Cultural Asset Pack:
 * `pack_c3_culture_steppe_nomad_khanate` (`domain: 'cultures'`, polity: `neutral_steppe_nomad_khanate`)
 * 12 Full-Category Micro-Voxel Assets of the Steppe Nomad Golden-Tent Khanate.
 *
 * Strict isolation & hygiene compliance:
 * - Relative imports strictly use ../../../../contracts/validators.js and ./ local helpers.
 * - Zero Unicode emoji and zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  STEPPE_PALETTE,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
} from './steppeVoxelEngine.js';
import { STEPPE_KHANATE_ENTRIES } from './steppeAssets.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_brass_tray_whole_roast_lamb.js';
import * as _p3Mod0 from './p3f_steppe_wild_mustang.js';
import * as _p3Mod1 from './p3w_inst_steppe_two_string_tobshuur.js';
import * as _p3Mod2 from './p3w_wep_turkic_inlaid_cavalry_sabre.js';
import * as _p3s2Mod0 from './p3b_c3_sk_bld_falconer_relay_horse_station.js';
import * as _p3s2Mod1 from './p3b_c3_sk_bld_golden_horn_council_pavilion.js';
import * as _p45Mod0 from './p5d_silver_bowl_aged_mare_kumis.js';
import * as _p45Mod1 from './p5f_carved_eagle_falcon_perch_chest.js';
import * as _p45Mod2 from './p5r_skywolf_golden_paiza_tally.js';

export {
  STEPPE_PALETTE,
  STEPPE_KHANATE_ENTRIES,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
};

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'NaturalFaunaSizeTierArchetypeBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c3_culture_steppe_nomad_khanate',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: STEPPE_KHANATE_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      STEPPE_KHANATE_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c3_culture_steppe_nomad_khanate',
      entries: STEPPE_KHANATE_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_sk_dish_brass_tray_whole_roast_lamb: Object.freeze({ mod: _p2Mod0, vs: 0.008, span: Object.freeze([96, 36, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.344, y: 0.0, z: -0.2 }), max: Object.freeze({ x: 0.344, y: 0.216, z: 0.2 }) }) }),
  c3_sk_fauna_steppe_wild_mustang: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.2178, y: 0.0, z: -0.801 }), max: Object.freeze({ x: 0.2178, y: 1.584, z: 0.801 }) }) }),
  c3_sk_inst_steppe_two_string_tobshuur: Object.freeze({ mod: _p3Mod1, vs: 0.006, span: Object.freeze([46, 142, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.039 }), max: Object.freeze({ x: 0.117, y: 0.834, z: 0.039 }) }) }),
  c3_sk_wep_turkic_inlaid_cavalry_sabre: Object.freeze({ mod: _p3Mod2, vs: 0.007, span: Object.freeze([48, 152, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1085, y: 0.0, z: -0.0245 }), max: Object.freeze({ x: 0.1085, y: 1.008, z: 0.0245 }) }) }),
  c3_sk_bld_falconer_relay_horse_station: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([120, 104, 102]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3, y: 0.0, z: -4.25 }), max: Object.freeze({ x: 5.3, y: 9.8, z: 4.25 }) }), kineticParts: [{"node": "relay_dispatch_bell", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0.1, 3.1, 3.7], "amplitudeRad": 0.14, "frequencyHz": 0.42, "phaseRad": 0.2, "description": "Swinging gilt-bronze courier relay dispatch bell hung beside the South birchwood portal."}], furnishingMeta: {"interactionSockets": [{"id": "sock_relay_south_portal", "kind": "door_entry", "label": "白桦柱廊南向驿站主门", "approachLocal": {"position": {"x": -1.5, "y": 0, "z": 4.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.5, "y": 0, "z": 3.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.5, "y": 0, "z": 2.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_falconry_gear_bench", "kind": "workstation", "label": "二层驯鹰皮具与鹰帽修整台", "approachLocal": {"position": {"x": 0.4, "y": 3.4, "z": 1.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 0.4, "y": 4.2, "z": 1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 0.4, "y": 3.4, "z": 0.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_horse_watering_trough", "kind": "water_trough", "label": "东翼花岗岩铁箍饮马水槽", "approachLocal": {"position": {"x": 3.9, "y": 0, "z": 3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 3.9, "y": 0.6, "z": 2.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 3.9, "y": 0, "z": 3.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_yurt_central_hearth", "kind": "hearth_light", "label": "毡厅奶茶烤肉中央火塘", "approachLocal": {"position": {"x": -2.2, "y": 0, "z": 0.3}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -2.6, "y": 0.5, "z": 0.3}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -2, "y": 0, "z": 0.3}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_courier_dispatch_ledger", "kind": "text_lectern", "label": "一层官道驿马换乘符牌案", "approachLocal": {"position": {"x": -3.7, "y": 0, "z": 1.5}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": -3.7, "y": 0.8, "z": 2.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": -3.7, "y": 0, "z": 1.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_relay_bell_control", "kind": "mechanism_control", "label": "门廊金铜信使报驿铃", "part": "relay_dispatch_bell", "approachLocal": {"position": {"x": 0.1, "y": 0, "z": 4.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.1, "y": 2.6, "z": 3.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.1, "y": 0, "z": 4.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c3_sk_bld_golden_horn_council_pavilion: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([160, 152, 160]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.92 }), max: Object.freeze({ x: 5.0, y: 11.2, z: 4.92 }) }), kineticParts: [{"id": "gatehouse_sulde_ceremonial_standard", "node": "council_pavilion_sulde_standard", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0, 4, 4.32], "amplitudeRad": 0.08, "speedRadPerSec": 1.4}, {"id": "council_hall_hanging_lantern", "node": "council_pavilion_hanging_lantern", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0, 5.92, 2.08], "amplitudeRad": 0.1, "speedRadPerSec": 1.25}, {"id": "toono_oculus_gilded_windbell", "node": "council_pavilion_toono_windbell", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 10.4, -0.96], "speedRadPerSec": 0.45}], furnishingMeta: {"category": "khanate_council_pavilion", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_south_horn_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 4.32}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 5.12}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 4.16}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 3.2}}, "facingDeg": 180}, {"id": "sock_sulde_standard_altar", "kind": "control", "position": {"x": 0, "y": 0.16, "z": 4.8}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 5.28}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 4.72}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 5.28}}, "facingDeg": 180}, {"id": "sock_council_lantern_winch", "kind": "control", "position": {"x": 0, "y": 3.28, "z": 2.24}, "approachLocal": {"position": {"x": 0, "y": 3.28, "z": 2.72}}, "contactLocal": {"position": {"x": 0, "y": 3.28, "z": 2.08}}, "exitLocal": {"position": {"x": 0, "y": 3.28, "z": 2.72}}, "facingDeg": 180}, {"id": "sock_toono_windbell_cord", "kind": "control", "position": {"x": 0, "y": 3.28, "z": -2.72}, "approachLocal": {"position": {"x": 0, "y": 3.28, "z": -2.4}}, "contactLocal": {"position": {"x": 0, "y": 3.28, "z": -2.8}}, "exitLocal": {"position": {"x": 0, "y": 3.28, "z": -2.4}}, "facingDeg": 0}, {"id": "sock_khan_throne_seat", "kind": "seat", "position": {"x": 0, "y": 0.4, "z": -2.56}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": -1.76}}, "contactLocal": {"position": {"x": 0, "y": 0.4, "z": -2.56}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": -1.76}}, "facingDeg": 0}]} }),
  c3_sk_dish_silver_bowl_aged_mare_kumis: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 22, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.114 }), max: Object.freeze({ x: 0.168, y: 0.084, z: 0.114 }) }) }),
  c3_sk_furn_carved_eagle_falcon_perch_chest: Object.freeze({ mod: _p45Mod1, vs: 0.018, span: Object.freeze([100, 90, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.828, y: 0.0, z: -0.45 }), max: Object.freeze({ x: 0.828, y: 1.53, z: 0.45 }) }) }),
  c3_sk_relic_skywolf_golden_paiza_tally: Object.freeze({ mod: _p45Mod2, vs: 0.005, span: Object.freeze([50, 58, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0925, y: 0.0, z: -0.0625 }), max: Object.freeze({ x: 0.0925, y: 0.27, z: 0.0625 }) }) }),
});
import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';
import * as _w9cMod0 from '../../wardrobe/wave9c_v2/c3_sk_garment_sable_trim_brocade_deel.js';
import * as _w9cMod1 from '../../wardrobe/wave9c_v2/c3_sk_garment_upturned_steppe_riding_boots.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c3_sk_garment_sable_trim_brocade_deel: _w9cMod0,
  c3_sk_garment_upturned_steppe_riding_boots: _w9cMod1,
});
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES));

export default pack;
