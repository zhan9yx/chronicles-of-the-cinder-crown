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
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
