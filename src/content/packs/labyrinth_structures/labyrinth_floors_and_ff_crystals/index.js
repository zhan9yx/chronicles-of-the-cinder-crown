/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/index.js
 * Round C6 Agent 9 Isolated Polymorphic Asset Pack (Session 2 Voxel V3 Mastercraft Wave 11 Carbon-05 Full-Pack 28/28):
 * pack_c6_labyrinth_floors_and_ff_crystals
 * (28 multi-layer floating/subterranean labyrinth floor biomes, mana crystal cores,
 * mega-gates/safehouses/lifts, and disarmable mechanical traps).
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP names
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { FLOOR_BIOME_AND_CRYSTAL_ENTRIES as RAW_FLOOR_BIOME_AND_CRYSTAL_ENTRIES } from './floorBiomesAndCrystals.js';
import { GATES_AND_TRAPS_ENTRIES as RAW_GATES_AND_TRAPS_ENTRIES } from './gatesAndTraps.js';
import { countUnsupportedFloatingVoxels } from './labyrinthVoxelEngine.js';
import { upgradeLabyrinthPart1Entry } from './mastercraftPart1.js';
import { upgradeLabyrinthPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_trap_decoy_chest.js';
import * as _p45Mod0 from './p5p_aether_master_crystal.js';
import * as _p45Mod1 from './p5p_astrolabe_brass_altar.js';
import * as _p45Mod2 from './p4s2_lab_boss_bronze_gate.js';
import * as _p45Mod3 from './p4s2_lab_campfire_supply_niche.js';
import * as _p45Mod4 from './p5p_levitation_anchor_stele.js';
import * as _p45Mod5 from './p5p_miasma_vent_nozzle.js';
import * as _p45Mod6 from './p5p_pendulum_blade_slot.js';
import * as _p45Mod7 from './p4s2_lab_portcullis_lift_gate.js';
import * as _p45Mod8 from './p5p_refraction_conduit_dias.js';
import * as _p45Mod9 from './p4s2_lab_relief_vault_corridor.js';
import * as _p45Mod10 from './p5p_resonance_sub_cluster.js';
import * as _p45Mod11 from './p5p_rune_chain_pillar.js';
import * as _p45Mod12 from './p4s2_lab_safehouse_ward_stele.js';
import * as _p6bMod0 from './p6b_c6_lab_firejet_beast_wall.js';
import * as _p6bMod1 from './p6b_c6_lab_flip_spike_grate.js';
import * as _p6bMod2 from './p6b_c6_lab_poison_dart_wall.js';
import * as _p6bMod3 from './p6b_c6_lab_rockfall_pressure_plate.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c6_lab_broken_bridge_springpad.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c6_lab_crystal_vein_stratum.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c6_lab_gear_lift_platform.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c6_lab_glow_fungal_stratum.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c6_lab_inverted_belfry_stratum.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c6_lab_magma_ironbridge_stratum.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c6_lab_skywind_erosion_stratum.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c6_lab_sunken_temple_stratum.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c6_lab_teleport_rune_pad.js';
import * as _w8aMod0 from './standalone/w8_atomic_c6_lab_crystal_cooling_basin.js';
export const PACK_ID = 'pack_c6_labyrinth_floors_and_ff_crystals';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_clockwork_relic_expedition',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'kingdom_morningstar',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'SubterraneanStratumBiomeBase',
  'LabyrinthInhabitedStructureBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const FLOOR_BIOME_AND_CRYSTAL_ENTRIES = Object.freeze(
  RAW_FLOOR_BIOME_AND_CRYSTAL_ENTRIES.map((entry) =>
    upgradeLabyrinthPart2Entry(upgradeLabyrinthPart1Entry(entry))
  )
);

export const GATES_AND_TRAPS_ENTRIES = Object.freeze(
  RAW_GATES_AND_TRAPS_ENTRIES.map((entry) =>
    upgradeLabyrinthPart2Entry(upgradeLabyrinthPart1Entry(entry))
  )
);

export const entries = Object.freeze([
  ...FLOOR_BIOME_AND_CRYSTAL_ENTRIES,
  ...GATES_AND_TRAPS_ENTRIES,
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
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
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

export { countUnsupportedFloatingVoxels };

const _PHASE2_OVERRIDES = Object.freeze({
  c6_lab_trap_decoy_chest: Object.freeze({ mod: _p2Mod0, vs: 0.012, span: Object.freeze([68, 48, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.354, y: 0.0, z: -0.222 }), max: Object.freeze({ x: 0.354, y: 0.552, z: 0.222 }) }) }),
  c6_lab_aether_master_crystal: Object.freeze({ mod: _p45Mod0, vs: 0.025, span: Object.freeze([96, 152, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9375, y: 0.0, z: -0.9375 }), max: Object.freeze({ x: 0.9375, y: 3.675, z: 0.9375 }) }) }),
  c6_lab_astrolabe_brass_altar: Object.freeze({ mod: _p45Mod1, vs: 0.02, span: Object.freeze([62, 98, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.57, y: 0.0, z: -0.57 }), max: Object.freeze({ x: 0.57, y: 1.94, z: 0.57 }) }) }),
  c6_lab_boss_bronze_gate: Object.freeze({ mod: _p45Mod2, vs: 0.08, span: Object.freeze([164, 152, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -3.52 }), max: Object.freeze({ x: 5.6, y: 10.64, z: 3.52 }) }) }),
  c6_lab_campfire_supply_niche: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([144, 120, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -5.16 }), max: Object.freeze({ x: 5.16, y: 8.88, z: 5.16 }) }) }),
  c6_lab_levitation_anchor_stele: Object.freeze({ mod: _p45Mod4, vs: 0.015625, span: Object.freeze([62, 112, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4453, y: 0.0, z: -0.4453 }), max: Object.freeze({ x: 0.4453, y: 1.6875, z: 0.4453 }) }) }),
  c6_lab_miasma_vent_nozzle: Object.freeze({ mod: _p45Mod5, vs: 0.015625, span: Object.freeze([66, 70, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3984, y: 0.0, z: -0.3984 }), max: Object.freeze({ x: 0.3984, y: 1.0156, z: 0.3984 }) }) }),
  c6_lab_pendulum_blade_slot: Object.freeze({ mod: _p45Mod6, vs: 0.025, span: Object.freeze([128, 146, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -1.5375, y: 0.0, z: -0.85 }), max: Object.freeze({ x: 1.5375, y: 3.575, z: 0.85 }) }) }),
  c6_lab_portcullis_lift_gate: Object.freeze({ mod: _p45Mod7, vs: 0.1, span: Object.freeze([122, 88, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3, y: 0.0, z: -4.0 }), max: Object.freeze({ x: 5.3, y: 8.8, z: 4.0 }) }) }),
  c6_lab_refraction_conduit_dias: Object.freeze({ mod: _p45Mod8, vs: 0.02, span: Object.freeze([60, 92, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.55, y: 0.0, z: -0.55 }), max: Object.freeze({ x: 0.55, y: 1.78, z: 0.55 }) }) }),
  c6_lab_relief_vault_corridor: Object.freeze({ mod: _p45Mod9, vs: 0.08, span: Object.freeze([128, 104, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -4.84, y: 0.0, z: -5.56 }), max: Object.freeze({ x: 4.84, y: 8.24, z: 5.56 }) }) }),
  c6_lab_resonance_sub_cluster: Object.freeze({ mod: _p45Mod10, vs: 0.015625, span: Object.freeze([64, 76, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4063, y: 0.0, z: -0.3125 }), max: Object.freeze({ x: 0.4063, y: 1.125, z: 0.3125 }) }) }),
  c6_lab_rune_chain_pillar: Object.freeze({ mod: _p45Mod11, vs: 0.020833, span: Object.freeze([60, 110, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5313, y: 0.0, z: -0.5313 }), max: Object.freeze({ x: 0.5312, y: 2.1875, z: 0.5312 }) }) }),
  c6_lab_safehouse_ward_stele: Object.freeze({ mod: _p45Mod12, vs: 0.1, span: Object.freeze([108, 98, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 5.0, y: 9.5, z: 5.0 }) }) }),
  c6_lab_firejet_beast_wall: Object.freeze({ mod: _p6bMod0, vs: 0.012, span: Object.freeze([96, 118, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.528, y: 0, z: -0.438 }), max: Object.freeze({ x: 0.528, y: 1.38, z: 0.438 }) }) }),
  c6_lab_flip_spike_grate: Object.freeze({ mod: _p6bMod1, vs: 0.008, span: Object.freeze([116, 84, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4, y: 0, z: -0.384 }), max: Object.freeze({ x: 0.4, y: 0.504, z: 0.384 }) }) }),
  c6_lab_poison_dart_wall: Object.freeze({ mod: _p6bMod2, vs: 0.008, span: Object.freeze([136, 140, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0, z: -0.348 }), max: Object.freeze({ x: 0.48, y: 1.096, z: 0.348 }) }) }),
  c6_lab_rockfall_pressure_plate: Object.freeze({ mod: _p6bMod3, vs: 0.01, span: Object.freeze([104, 40, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0, z: -0.5 }), max: Object.freeze({ x: 0.48, y: 0.35, z: 0.5 }) }) }),
  c6_lab_broken_bridge_springpad: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([131, 47, 94]), bounds: Object.freeze({ min: Object.freeze({ x: -3.275, y: 0, z: -2.35 }), max: Object.freeze({ x: 3.275, y: 2.35, z: 2.35 }) }) }),
  c6_lab_crystal_vein_stratum: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([109, 99, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.2 }), max: Object.freeze({ x: 2.725, y: 4.95, z: 2.2 }) }) }),
  c6_lab_gear_lift_platform: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([97, 117, 97]), bounds: Object.freeze({ min: Object.freeze({ x: -2.425, y: 0, z: -2.425 }), max: Object.freeze({ x: 2.425, y: 5.85, z: 2.425 }) }) }),
  c6_lab_glow_fungal_stratum: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([111, 93, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -2.775, y: 0, z: -2.25 }), max: Object.freeze({ x: 2.775, y: 4.65, z: 2.25 }) }) }),
  c6_lab_inverted_belfry_stratum: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([109, 103, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.725, y: 5.15, z: 2.725 }) }) }),
  c6_lab_magma_ironbridge_stratum: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([108, 59, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.7, y: 2.95, z: 2.7 }) }) }),
  c6_lab_skywind_erosion_stratum: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([107, 89, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.675, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.675, y: 4.45, z: 2.7 }) }) }),
  c6_lab_sunken_temple_stratum: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([108, 74, 107]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.675 }), max: Object.freeze({ x: 2.7, y: 3.7, z: 2.675 }) }) }),
  c6_lab_teleport_rune_pad: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([113, 71, 113]), bounds: Object.freeze({ min: Object.freeze({ x: -2.825, y: 0, z: -2.825 }), max: Object.freeze({ x: 2.825, y: 3.55, z: 2.825 }) }) }),
  c6_lab_crystal_cooling_basin: Object.freeze({ mod: _w8aMod0, vs: 0.024, span: Object.freeze([56, 58, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -0.672, y: 0, z: -0.66 }), max: Object.freeze({ x: 0.672, y: 1.392, z: 0.66 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
