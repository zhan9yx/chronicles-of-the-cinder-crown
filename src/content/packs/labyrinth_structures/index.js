/**
 * @file src/content/packs/labyrinth_structures/index.js
 * Track C C1-06 Isolated Polymorphic Asset Pack:
 * pack_c1_labyrinth_structures_enclaves (8 enterable subterranean dwellings +
 * 4 sparse subterranean native faction enclaves = 12 micro-voxel assets).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { LABYRINTH_INHABITED_STRUCTURE_ENTRIES } from './inhabitedStructures.js';
import { SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES } from './sparseEnclaves.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './r18_c1_lab_enclave_sporelight_myconid_wharf.js';
import * as _p3s2Mod0 from './p3b_c1_lab_golden_country_hearth_farmhouse.js';
import * as _p3s2Mod1 from './p3b_c1_lab_sunken_stone_timber_cottage.js';
import * as _p45Mod0 from './p4s2_aquifer_crystal_survey_shelter.js';
import * as _p45Mod1 from './p4s2_dwarven_runic_ward_stone_lodge.js';
import * as _p45Mod2 from './p4s2_deep_forge_rail_outpost.js';
import * as _p45Mod3 from './p4s2_shadow_caravan_delver_camp.js';
import * as _p45Mod4 from './p4s2_sunken_crown_cistern_ward.js';
import * as _p45Mod5 from './p4s2_karst_river_stonewheel_watermill.js';
import * as _p45Mod6 from './p4s2_monster_chef_ironpot_safehouse.js';
import * as _p45Mod7 from './p4s2_obsidian_geothermal_forge_hut.js';
import * as _p45Mod8 from './p4s2_orcish_subterranean_granary_cabin.js';

export const PACK_ID = 'pack_c1_labyrinth_structures_enclaves';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
  'kingdom_morningstar',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'LabyrinthInhabitedStructureBase',
  'SubterraneanSparseEnclaveBase',
]);

export const entries = Object.freeze([
  ...LABYRINTH_INHABITED_STRUCTURE_ENTRIES,
  ...SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope) {
    let disposed = false;
    const instances = Object.freeze(
      entries.map((entry) => entry.createInstance())
    );
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      dispose,
    });
  },
  dispose() {},
});

export {
  LABYRINTH_INHABITED_STRUCTURE_ENTRIES,
  SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c1_lab_enclave_sporelight_myconid_wharf: Object.freeze({ mod: _p2Mod0, vs: 0.0625, span: Object.freeze([145, 124, 134]), bounds: Object.freeze({ min: Object.freeze({ x: -4.5313, y: -0.875, z: -4.1875 }), max: Object.freeze({ x: 4.5313, y: 6.875, z: 4.1875 }) }), kineticParts: _p2Mod0.kineticParts, furnishingMeta: _p2Mod0.furnishingMeta }),
  c1_lab_golden_country_hearth_farmhouse: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([128, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -5.45, y: 0.0, z: -4.65 }), max: Object.freeze({ x: 5.45, y: 10.7, z: 4.65 }) }), kineticParts: [{"node": "porch_country_lantern", "kind": "porch_country_lantern", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 2.9, 4.2], "amplitude": 0.18, "periodSec": 4, "phase": 0.25}, {"node": "farmhouse_rooster_vane", "kind": "farmhouse_rooster_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 10.2, 0], "amplitude": 0.85, "periodSec": 7.8, "phase": 1.1}], furnishingMeta: {"buildingRole": "country_hearth_farmhouse", "storageProfile": {"kind": "farmhouse_grain_chest", "slots": 16}, "interactionSockets": [{"id": "socket_farmhouse_south_portal", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.8}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.8}}}, {"id": "socket_country_hearth", "role": "station", "approachLocal": {"position": {"x": 2.6, "y": 0, "z": 0}}, "contactLocal": {"position": {"x": 3.2, "y": 0, "z": 0}}, "exitLocal": {"position": {"x": 2.2, "y": 0, "z": 0}}}, {"id": "socket_loft_bed", "role": "rest", "approachLocal": {"position": {"x": 1.2, "y": 3.4, "z": -1.2}}, "contactLocal": {"position": {"x": 1.2, "y": 3.4, "z": -1.8}}, "exitLocal": {"position": {"x": 1.2, "y": 3.4, "z": -1}}}, {"id": "socket_grain_storage_chest", "role": "storage", "approachLocal": {"position": {"x": 2.2, "y": 3.4, "z": 0.6}}, "contactLocal": {"position": {"x": 2.2, "y": 3.4, "z": 1.2}}, "exitLocal": {"position": {"x": 2.2, "y": 3.4, "z": 0.4}}}, {"id": "socket_porch_country_lantern", "role": "control", "part": "porch_country_lantern", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.2}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.8}}}, {"id": "socket_farmhouse_rooster_vane", "role": "control", "part": "farmhouse_rooster_vane", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 1.2}}, "contactLocal": {"position": {"x": 0, "y": 3.4, "z": 0.8}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 1.6}}}]} }),
  c1_lab_sunken_stone_timber_cottage: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([160, 124, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.92 }), max: Object.freeze({ x: 5.0, y: 9.68, z: 4.92 }) }), kineticParts: [{"id": "cottage_oak_front_door", "node": "cottage_oak_front_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.88, 0.24, 2.88], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.8}, {"id": "cottage_porch_lantern", "node": "cottage_porch_lantern", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0.08, 2.72, 3.68], "amplitudeRad": 0.14, "speedRadPerSec": 1.7}, {"id": "cottage_roof_vane", "node": "cottage_roof_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0.08, 8.88, -0.64], "speedRadPerSec": 0.4}], furnishingMeta: {"category": "sunken_stone_timber_cottage", "stories": 2, "floors": 2, "storageProfile": {"kind": "cellar_and_attic_storage", "slots": 18}, "interactionSockets": [{"id": "sock_south_cottage_portal", "kind": "portal", "position": {"x": 0.08, "y": 0.16, "z": 3.04}, "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.84}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.04}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.4}}, "facingDeg": 180}, {"id": "sock_porch_lantern", "kind": "control", "position": {"x": 0.88, "y": 0.16, "z": 3.68}, "approachLocal": {"position": {"x": 0.88, "y": 0.16, "z": 4.16}}, "contactLocal": {"position": {"x": 0.88, "y": 0.16, "z": 3.68}}, "exitLocal": {"position": {"x": 0.88, "y": 0.16, "z": 4.16}}, "facingDeg": 180}, {"id": "sock_east_hearth_firebox", "kind": "hearth", "position": {"x": 3.52, "y": 0.16, "z": -0.64}, "approachLocal": {"position": {"x": 2.88, "y": 0.16, "z": -0.64}}, "contactLocal": {"position": {"x": 3.52, "y": 0.16, "z": -0.64}}, "exitLocal": {"position": {"x": 2.88, "y": 0.16, "z": -0.64}}, "facingDeg": 90}, {"id": "sock_cellar_provision_shelf", "kind": "storage", "position": {"x": 2.4, "y": 0.16, "z": -3.36}, "approachLocal": {"position": {"x": 2.4, "y": 0.16, "z": -2.72}}, "contactLocal": {"position": {"x": 2.4, "y": 0.16, "z": -3.36}}, "exitLocal": {"position": {"x": 2.4, "y": 0.16, "z": -2.56}}, "facingDeg": 0}, {"id": "sock_attic_travel_chest", "kind": "storage", "position": {"x": 3.04, "y": 3.28, "z": 1.12}, "approachLocal": {"position": {"x": 2.4, "y": 3.28, "z": 1.12}}, "contactLocal": {"position": {"x": 3.04, "y": 3.28, "z": 1.12}}, "exitLocal": {"position": {"x": 2.4, "y": 3.28, "z": 0.8}}, "facingDeg": 90}]} }),
  c1_lab_aquifer_crystal_survey_shelter: Object.freeze({ mod: _p45Mod0, vs: 0.08, span: Object.freeze([136, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 5.12, y: 6.96, z: 3.84 }) }) }),
  c1_lab_dwarven_runic_ward_stone_lodge: Object.freeze({ mod: _p45Mod1, vs: 0.0625, span: Object.freeze([186, 187, 153]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8125, y: -0.875, z: -4.7813 }), max: Object.freeze({ x: 5.8125, y: 10.8125, z: 4.7813 }) }), kineticParts: [{"node":"dwarven_vault_door","mode":"actuator","travel":"rotate","axis":[0,1,0],"amplitude":1.48,"speed":1,"pivot":[1.4688,0.0625,-3.75]},{"node":"ward_resonator_ring","mode":"rotate","axis":[0,1,0],"speed":0.58,"pivot":[-0.1563,1.125,-0.625]},{"node":"mine_vent_gear","mode":"rotate","axis":[1,0,0],"speed":0.45,"pivot":[5.2188,4.625,-0.625]},{"node":"copperanvil_guild_sign","mode":"oscillate","axis":[0,0,1],"amplitude":0.08,"speed":1.3,"pivot":[-2.2188,2.5,4.0625]}], furnishingMeta: _p45Mod1.furnishingMeta }),
  c1_lab_enclave_deep_forge_rail_outpost: Object.freeze({ mod: _p45Mod2, vs: 0.0625, span: Object.freeze([189, 168, 141]), bounds: Object.freeze({ min: Object.freeze({ x: -5.9063, y: -0.875, z: -4.4063 }), max: Object.freeze({ x: 5.9063, y: 9.625, z: 4.4063 }) }), kineticParts: [{"node":"rail_turntable_deck","kind":"mine_rail_turntable","mode":"rotate","axis":[0,1,0],"pivot":[-3.1563,0.0625,3.7813],"speed":0.28},{"node":"hopper_chute_gate","kind":"ore_hopper_chute_gate","mode":"actuator","travel":"rotate","axis":[1,0,0],"pivot":[-3.1563,1.875,0.0938],"amplitude":0.52,"speed":1},{"node":"forge_chimney_damper_cap","kind":"forge_chimney_damper","mode":"actuator","travel":"rotate","axis":[0,0,1],"pivot":[5.1563,9.625,-0.1563],"amplitude":0.38,"speed":0.9}], furnishingMeta: _p45Mod2.furnishingMeta }),
  c1_lab_enclave_shadow_caravan_delver_camp: Object.freeze({ mod: _p45Mod3, vs: 0.0625, span: Object.freeze([158, 151, 142]), bounds: Object.freeze({ min: Object.freeze({ x: -4.9375, y: 0.0, z: -4.4375 }), max: Object.freeze({ x: 4.9375, y: 9.4375, z: 4.4375 }) }), kineticParts: _p45Mod3.kineticParts, furnishingMeta: _p45Mod3.furnishingMeta }),
  c1_lab_enclave_sunken_crown_cistern_ward: Object.freeze({ mod: _p45Mod4, vs: 0.0625, span: Object.freeze([169, 136, 159]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2813, y: -0.875, z: -4.9688 }), max: Object.freeze({ x: 5.2813, y: 7.625, z: 4.9688 }) }), kineticParts: _p45Mod4.kineticParts, furnishingMeta: _p45Mod4.furnishingMeta }),
  c1_lab_karst_river_stonewheel_watermill: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([152, 112, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -3.68 }), max: Object.freeze({ x: 5.12, y: 8.96, z: 3.68 }) }) }),
  c1_lab_monster_chef_ironpot_safehouse: Object.freeze({ mod: _p45Mod6, vs: 0.1, span: Object.freeze([116, 86, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.8, y: 0.0, z: -3.9 }), max: Object.freeze({ x: 4.8, y: 8.0, z: 3.9 }) }) }),
  c1_lab_obsidian_geothermal_forge_hut: Object.freeze({ mod: _p45Mod7, vs: 0.0625, span: Object.freeze([167, 163, 146]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2188, y: -0.875, z: -4.5625 }), max: Object.freeze({ x: 5.2188, y: 9.3125, z: 4.5625 }) }), kineticParts: _p45Mod7.kineticParts, furnishingMeta: _p45Mod7.furnishingMeta }),
  c1_lab_orcish_subterranean_granary_cabin: Object.freeze({ mod: _p45Mod8, vs: 0.08, span: Object.freeze([136, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.12, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 5.12, y: 6.8, z: 3.84 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
