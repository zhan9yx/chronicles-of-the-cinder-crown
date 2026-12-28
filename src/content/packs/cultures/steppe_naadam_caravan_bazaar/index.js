/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/index.js
 * Track C C4-05 Lazy-Loadable Cultural Asset Pack:
 * `pack_c4_culture_steppe_naadam_caravan_bazaar` (`domain: 'cultures'`, polity: `neutral_steppe_nomad_khanate`)
 * 12 Full-Spectrum Micro-Voxel Assets of the Steppe Naadam Festival, Silk-Road Caravan Bazaar,
 * and Leasable Feltweaver Saddle Workshop.
 *
 * Strict isolation & hygiene compliance:
 * - Relative imports strictly use ../../../../contracts/validators.js and ./ local helpers.
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero raw affinity number leaks.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  NAADAM_PALETTE,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
} from './naadamVoxelEngine.js';
import { NAADAM_BAZAAR_ENTRIES } from './naadamAssets.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_dried_curd_boortsog_wooden_platter.js';
import * as _p3Mod0 from './p3f_bactrian_wool_camel.js';
import * as _p3Mod1 from './p3a_furn_argal_iron_tea_hearth_brazier.js';
import * as _p3s2Mod0 from './p3b_c4_sk_bld_caravan_camel_wool_exchange.js';
import * as _p45Mod0 from './p5d_salted_butter_millet_milk_tea_pot.js';
import * as _p4wMod0 from './p4w_inst_carved_stallion_morin_khuur.js';
import * as _p4wMod1 from './p4w_wep_horn_sinew_steppe_composite_bow.js';
import * as _w8aMod0 from './standalone/w8_atomic_c4_sk_furn_embroidered_felt_wall_divan.js';
import * as _w8aMod1 from './standalone/w8_atomic_c4_sk_quest_great_sky_eagle_relay_race.js';

export {
  NAADAM_PALETTE,
  NAADAM_BAZAAR_ENTRIES,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
};

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'NaturalFaunaSizeTierArchetypeBase',
  'QuestChainGraphBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c4_culture_steppe_naadam_caravan_bazaar',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: NAADAM_BAZAAR_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      NAADAM_BAZAAR_ENTRIES.map((entry) => entry.createInstance())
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
      packId: 'pack_c4_culture_steppe_naadam_caravan_bazaar',
      entries: NAADAM_BAZAAR_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_sk_dish_dried_curd_boortsog_wooden_platter: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([64, 20, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.183, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.183, y: 0.09, z: 0.135 }) }) }),
  c4_sk_fauna_bactrian_wool_camel: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.319, y: 0.0, z: -1.276 }), max: Object.freeze({ x: 0.319, y: 1.782, z: 1.276 }) }) }),
  c4_sk_furn_argal_iron_tea_hearth_brazier: Object.freeze({ mod: _p3Mod1, vs: 0.02, span: Object.freeze([100, 120, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.87, y: 0.0, z: -0.87 }), max: Object.freeze({ x: 0.87, y: 2.32, z: 0.87 }) }) }),
  c4_sk_bld_caravan_camel_wool_exchange: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([152, 128, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -4.2 }), max: Object.freeze({ x: 5.0, y: 10.24, z: 4.2 }) }), kineticParts: [{"id": "exchange_caravan_door", "node": "exchange_caravan_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.96, 0.24, 3.2], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.7}, {"id": "exchange_wool_scale", "node": "exchange_wool_scale", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0, 1.76, -0.32], "amplitudeRad": 0.16, "speedRadPerSec": 1.9}, {"id": "exchange_dome_finial", "node": "exchange_dome_finial", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 9.52, -0.16], "speedRadPerSec": 0.45}], furnishingMeta: {"category": "caravan_camel_wool_exchange", "stories": 2, "floors": 2, "storageProfile": {"kind": "camel_wool_bale_depot", "slots": 24}, "interactionSockets": [{"id": "sock_south_caravan_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 3.36}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 4.16}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 3.36}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 2.72}}, "facingDeg": 180}, {"id": "sock_wool_weighing_scale", "kind": "control", "position": {"x": 0, "y": 0.16, "z": 0.16}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 0.8}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 0.16}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 0.96}}, "facingDeg": 0}, {"id": "sock_caravan_broker_counter", "kind": "counter", "position": {"x": -1.76, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": -0.96, "y": 0.16, "z": 0.32}}, "contactLocal": {"position": {"x": -1.76, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": -0.8, "y": 0.16, "z": 0.64}}, "facingDeg": 270}, {"id": "sock_ground_wool_bale_stack", "kind": "storage", "position": {"x": -3.52, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": -2.72, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": -3.52, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": -2.56, "y": 0.16, "z": 0.16}}, "facingDeg": 270}, {"id": "sock_upper_kilim_archive", "kind": "storage", "position": {"x": -3.04, "y": 3.28, "z": 0}, "approachLocal": {"position": {"x": -2.24, "y": 3.28, "z": 0}}, "contactLocal": {"position": {"x": -3.04, "y": 3.28, "z": 0}}, "exitLocal": {"position": {"x": -2.08, "y": 3.28, "z": 0.32}}, "facingDeg": 270}]} }),
  c4_sk_dish_salted_butter_millet_milk_tea_pot: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 46, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.162, y: 0.264, z: 0.096 }) }) }),
  c4_sk_inst_carved_stallion_morin_khuur: Object.freeze({ mod: _p4wMod0, vs: 0.0125, span: Object.freeze([48, 96, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1813, y: 0, z: -0.0813 }), max: Object.freeze({ x: 0.1813, y: 1.175, z: 0.0812 }) }) }),
  c4_sk_wep_horn_sinew_steppe_composite_bow: Object.freeze({ mod: _p4wMod1, vs: 0.0125, span: Object.freeze([28, 110, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.05, y: 0, z: -0.1688 }), max: Object.freeze({ x: 0.05, y: 1.325, z: 0.1688 }) }) }),
  c4_sk_furn_embroidered_felt_wall_divan: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([118, 102, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -1.18, y: 0, z: -0.66 }), max: Object.freeze({ x: 1.18, y: 2.04, z: 0.66 }) }), interactionSockets: _w8aMod0.interactionSockets }),
  c4_sk_quest_great_sky_eagle_relay_race: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([118, 141, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -1.18, y: 0, z: -0.29 }), max: Object.freeze({ x: 1.18, y: 2.82, z: 0.29 }) }) }),
});
import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';
import * as _w9cMod0 from '../../wardrobe/wave9c_v2/c4_sk_garment_wrestler_studded_zodog_vest.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c4_sk_garment_wrestler_studded_zodog_vest: _w9cMod0,
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c4_sk_garment_silver_turquoise_tengri_belt.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c4_sk_garment_silver_turquoise_tengri_belt: _w10cMod0,
});
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyWave10cV2Pack(
  applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES),
  _WAVE10C_V2_OVERRIDES
));

export default pack;
