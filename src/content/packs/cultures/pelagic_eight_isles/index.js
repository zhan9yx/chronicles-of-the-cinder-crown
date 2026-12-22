/**
 * @file src/content/packs/cultures/pelagic_eight_isles/index.js
 * Track C Subagent C3-10 / Session 2 Voxel V3 Wave 14 Carbon-07 Full-Pack 12/12 Mastercraft
 * (`pack_c3_culture_pelagic_eight_isles`).
 *
 * Exports 12 Pelagic Eight Isles cultural assets across 6 polymorphic base classes:
 * - 2 Buildings (`ArchitecturalMassingAndDecayBase`, submerged -2.4m plinth, 2-story enterable)
 * - 2 Interior Furnishings (`PlaceableInteriorFurnishingBase`, 3x1 counter & 1x3 daybed)
 * - 2 Cultural Garments (`IsekaiRelicAndGuildArtifactBase`, shellLayer 2 dual-dye attire)
 * - 2 Voyager Arms & Instrument (`IsekaiRelicAndGuildArtifactBase`, unit-quaternion grips & stow)
 * - 2 Island Feast Dishes (`MonsterCulinaryIngredientAndDishBase`, single-draw-call platters)
 * - 1 Twin-Outrigger Crab-Claw Proa (`SeafaringVesselArchetypeBase`, 0.65m shallow draft)
 * - 1 Sunken Navigator Monolith Atoll (`OffshoreIslandAndSeaEncounterBase`, 1.50m lagoon anchorage)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  PELAGIC_BUILDING_ENTRIES,
  PELAGIC_FURNISHING_ENTRIES,
} from './pelagicArchitectureAndHome.js';
import {
  PELAGIC_GARMENT_ENTRIES,
  PELAGIC_WEAPON_INSTRUMENT_ENTRIES,
  PELAGIC_DISH_ENTRIES,
  PELAGIC_MARITIME_ENTRIES,
} from './pelagicAttireArmsAndFeast.js';
import { upgradePelagicEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_koa_wood_four_string_ukulele.js';
import * as _p3Mod1 from './p3w_wep_obsidian_tooth_shark_paddle_club.js';
import * as _p3s2Mod0 from './p3b_c3_pi_bld_palm_thatch_pearl_diver_lodge.js';
import * as _p45Mod0 from './p5b_obsidian_coral_navigator_shrine.js';
import * as _p45Mod1 from './p5d_banana_leaf_lava_roast_grouper.js';
import * as _p45Mod2 from './p5d_carved_coconut_pineapple_nectar.js';
import * as _p45Mod3 from './p5f_driftwood_pearl_barter_counter.js';
import * as _w7Ves0 from './standalone/w7_vessel_c3_pi_vessel_outrigger_crabclaw_proa.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c3_pi_island_sunken_navigator_monolith_atoll.js';
import * as _w8aMod0 from './standalone/w8_atomic_c3_pi_furn_woven_rattan_hammock_daybed.js';
export const PACK_ID = 'pack_c3_culture_pelagic_eight_isles';

export const PELAGIC_EIGHT_ISLES_ENTRIES = Object.freeze(
  [
    ...PELAGIC_BUILDING_ENTRIES,
    ...PELAGIC_FURNISHING_ENTRIES,
    ...PELAGIC_GARMENT_ENTRIES,
    ...PELAGIC_WEAPON_INSTRUMENT_ENTRIES,
    ...PELAGIC_DISH_ENTRIES,
    ...PELAGIC_MARITIME_ENTRIES,
  ].map((entry) => upgradePelagicEntry(entry))
);

export const PELAGIC_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
  'OffshoreIslandAndSeaEncounterBase',
]);

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  SeafaringVesselArchetypeBase: 'registerSeafaringVesselArchetype',
  OffshoreIslandAndSeaEncounterBase: 'registerOffshoreIslandOrSeaEncounter',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: 'cultures',
  polityIds: Object.freeze(['kingdom_greyharbor_south']),
  baseClassesUsed: PELAGIC_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: PELAGIC_EIGHT_ISLES_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      PELAGIC_EIGHT_ISLES_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;

    const loadedHandle = Object.freeze({
      packId: PACK_ID,
      entries: PELAGIC_EIGHT_ISLES_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    });

    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(() => {
        loadedHandle.dispose();
      });
    }

    return loadedHandle;
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (let i = 0; i < PELAGIC_EIGHT_ISLES_ENTRIES.length; i += 1) {
      const entry = PELAGIC_EIGHT_ISLES_ENTRIES[i];
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      if (!methodName || typeof registry[methodName] !== 'function') {
        throw new Error(
          `WorldContentRegistry is missing method "${methodName}" for baseClass "${entry.baseClass}"`
        );
      }
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    // Stateless descriptor; all runtime 3D meshes release via BuiltAssetHandle.dispose().
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_pi_inst_koa_wood_four_string_ukulele: Object.freeze({ mod: _p3Mod0, vs: 0.006, span: Object.freeze([44, 108, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.099, y: 0.0, z: -0.039 }), max: Object.freeze({ x: 0.099, y: 0.618, z: 0.039 }) }) }),
  c3_pi_wep_obsidian_tooth_shark_paddle_club: Object.freeze({ mod: _p3Mod1, vs: 0.007, span: Object.freeze([48, 166, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1365, y: 0.0, z: -0.0315 }), max: Object.freeze({ x: 0.1365, y: 1.127, z: 0.0315 }) }) }),
  c3_pi_bld_palm_thatch_pearl_diver_lodge: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([136, 104, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.75, y: 0.0, z: -5.2 }), max: Object.freeze({ x: 5.75, y: 8.9, z: 5.2 }) }), kineticParts: [{"node": "pearl_diver_shell_chime", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [2, 2.8, 4.2], "amplitudeRad": 0.16, "frequencyHz": 0.42, "phaseRad": 0.4, "description": "Swinging mother-of-pearl shell and driftwood wind chime suspended beneath the South veranda eave beam."}], furnishingMeta: {"interactionSockets": [{"id": "sock_pearl_lodge_front_door", "kind": "door_entry", "label": "采珠人长屋南向主门", "approachLocal": {"position": {"x": -0.8, "y": 0.4, "z": 3.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -0.8, "y": 0.4, "z": 2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -0.8, "y": 0.4, "z": 1.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_pearl_sorting_table", "kind": "workstation", "label": "檐廊砗磲分珠台", "approachLocal": {"position": {"x": 1.8, "y": 0.4, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 1.8, "y": 1.2, "z": 3.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1.8, "y": 0.4, "z": 4.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_pearl_washing_basin", "kind": "water_trough", "label": "东廊活蚝洗珠珊瑚石槽", "approachLocal": {"position": {"x": 3.7, "y": 0.4, "z": -1.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 4.5, "y": 0.9, "z": -1.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 3.7, "y": 0.4, "z": -0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_diver_sleeping_dais", "kind": "rest_platform", "label": "露兜草编采珠人卧榻", "approachLocal": {"position": {"x": -2, "y": 0.4, "z": 0.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.2, "y": 0.7, "z": 0.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.8, "y": 0.4, "z": 0.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_tide_log_board", "kind": "notice_board", "label": "潮汐采珠海图木牌", "approachLocal": {"position": {"x": -2.6, "y": 0.4, "z": 3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.6, "y": 1.8, "z": 2.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.6, "y": 0.4, "z": 3.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_pearl_shell_chime", "kind": "chime_control", "label": "檐下贝壳海风铃", "part": "pearl_diver_shell_chime", "approachLocal": {"position": {"x": 2, "y": 0.4, "z": 3.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 2, "y": 2.8, "z": 4.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 2, "y": 0.4, "z": 3.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}]} }),
  c3_pi_bld_obsidian_coral_navigator_shrine: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([136, 124, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -6.8, y: 0.0, z: -5.2 }), max: Object.freeze({ x: 6.8, y: 11.5, z: 5.2 }) }) }),
  c3_pi_dish_banana_leaf_lava_roast_grouper: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([74, 30, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.186, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.186, y: 0.084, z: 0.117 }) }) }),
  c3_pi_dish_carved_coconut_pineapple_nectar: Object.freeze({ mod: _p45Mod2, vs: 0.006, span: Object.freeze([56, 42, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.126, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.126, y: 0.24, z: 0.108 }) }) }),
  c3_pi_furn_driftwood_pearl_barter_counter: Object.freeze({ mod: _p45Mod3, vs: 0.02, span: Object.freeze([112, 86, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0.0, z: -0.39 }), max: Object.freeze({ x: 1.04, y: 1.62, z: 0.39 }) }) }),
  c3_pi_vessel_outrigger_crabclaw_proa: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([81, 127, 256]), bounds: Object.freeze({ min: Object.freeze({ x: -2.5313, y: 0, z: -8 }), max: Object.freeze({ x: 2.5313, y: 7.9375, z: 8 }) }) }),
  c3_pi_island_sunken_navigator_monolith_atoll: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([60, 77, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.5, y: 0, z: -1.45 }), max: Object.freeze({ x: 1.5, y: 3.85, z: 1.45 }) }) }),
  c3_pi_furn_woven_rattan_hammock_daybed: Object.freeze({ mod: _w8aMod0, vs: 0.028, span: Object.freeze([78, 40, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -1.092, y: 0, z: -0.518 }), max: Object.freeze({ x: 1.092, y: 1.12, z: 0.518 }) }), interactionSockets: _w8aMod0.interactionSockets }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c3_pi_garment_shell_beaded_voyager_tunic.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c3_pi_garment_shell_beaded_voyager_tunic: _w10cMod0,
});
import { applyWave15cV2Pack } from '../../wardrobe/wave15c_v2/wire.js';
import * as _w15cMod0 from '../../wardrobe/wave15c_v2/c3_pi_garment_sea_hawk_feather_headband.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c3_pi_garment_sea_hawk_feather_headband: _w15cMod0,
});
export const pack = applyWave15cV2Pack(
  applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES),
  _WAVE15C_V2_OVERRIDES
);

export default pack;
