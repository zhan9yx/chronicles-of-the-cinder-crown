/**
 * @file src/content/packs/cultures/concord_emerald_bough/index.js
 * Track C Carbon Subagent C3-03 / Session 2 Voxel V3 Wave 13 Carbon-10 Full-Pack 12/12 Mastercraft:
 * `pack_c3_culture_concord_emerald_bough` (12 assets across 5 V3 categories).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { EMERALD_BOUGH_ASSET_SPECS } from './emeraldBoughAssets.js';
import { buildEmeraldBoughVisual } from './emeraldBoughVoxelMesher.js';
import { upgradeEmeraldBoughEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_silver_crest_songbird.js';
import * as _p2Mod1 from './at4_p2_c3_eb_furn_vine_inlaid_silk_display_rack.js';
import * as _p3Mod0 from './p3w_inst_elderwood_pan_flute.js';
import * as _p3Mod1 from './p3w_wep_moonbeam_twin_leafblade.js';
import * as _p3s2Mod0 from './p3b_c3_eb_bld_canopy_herb_tea_house.js';
import * as _p3s2Mod1 from './p3b_c3_eb_bld_heartwood_moonwell_pavilion.js';
import * as _p45Mod0 from './p5d_chanterelle_blossom_clear_broth.js';
import * as _p45Mod1 from './p5d_honeyed_pinecone_berry_tart.js';
import * as _p45Mod2 from './p5r_ancient_bough_seed_lantern.js';
import * as _w8aMod0 from './standalone/w8_atomic_c3_eb_furn_moonstone_lotus_hanging_lamp.js';

const BASE_CLASS_CTORS = Object.freeze({
  ArchitecturalMassingAndDecayBase,
  PlaceableInteriorFurnishingBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
});

const REGISTRY_METHODS_BY_BASE_CLASS = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  NaturalFaunaSizeTierArchetypeBase: 'registerNaturalFaunaArchetype',
});

function instantiatePolymorphicEntry(spec) {
  const Ctor = BASE_CLASS_CTORS[spec.baseClass];
  if (!Ctor) {
    throw new Error(`Unsupported baseClass "${spec.baseClass}" on ${spec.id}`);
  }
  if (spec.category === 'fauna') {
    const plainRes = validatePlainNaturalFaunaName(spec.name);
    if (!plainRes.valid) {
      throw new Error(`Non-plain fauna name "${spec.name}" on ${spec.id}: ${plainRes.reason}`);
    }
  }
  return new Ctor({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: spec.iconRecipe.recipeId,
    tags: [...spec.tags],
    polityId: 'concord_emerald_bough',
    ...(spec.instanceConfig || {}),
  });
}

function createCultureEntryDescriptor(spec) {
  const descriptor = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'cultures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders: Object.freeze([...spec.colliders]),
    budget: spec.budget,
    iconRecipe: spec.iconRecipe,

    createInstance() {
      return instantiatePolymorphicEntry(spec);
    },

    buildVisual(ctx = {}) {
      return buildEmeraldBoughVisual(spec, ctx);
    },
  };

  if (spec.allowSubmergedBelowZero === true) {
    descriptor.allowSubmergedBelowZero = true;
  }
  if (spec.interactionSockets) {
    descriptor.interactionSockets = Object.freeze([...spec.interactionSockets]);
  }
  if (spec.buildingMeta) {
    descriptor.buildingMeta = spec.buildingMeta;
  }
  if (spec.furnishingMeta) {
    descriptor.furnishingMeta = spec.furnishingMeta;
  }
  if (spec.garmentMeta) {
    descriptor.garmentMeta = spec.garmentMeta;
  }
  if (spec.attachmentProfile) {
    descriptor.attachmentProfile = spec.attachmentProfile;
  }
  if (spec.creatureMeta) {
    descriptor.creatureMeta = spec.creatureMeta;
  }

  return Object.freeze(descriptor);
}

const ENTRIES = Object.freeze(
  EMERALD_BOUGH_ASSET_SPECS.map((spec) => upgradeEmeraldBoughEntry(createCultureEntryDescriptor(spec)))
);

const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'NaturalFaunaSizeTierArchetypeBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c3_culture_concord_emerald_bough',
  packVersion: '1.0.0',
  craftTier: MASTER,
  domain: 'cultures',
  polityIds: Object.freeze(['concord_emerald_bough']),
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: 'pack_c3_culture_concord_emerald_bough',
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      const method = REGISTRY_METHODS_BY_BASE_CLASS[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(`WorldContentRegistry missing method "${method}" for ${entry.baseClass}`);
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_eb_fauna_silver_crest_songbird: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.0038, bounds: Object.freeze({ min: Object.freeze({ x: -0.3892, y: 0.0, z: -0.392 }), max: Object.freeze({ x: 0.3892, y: 0.504, z: 0.392 }) }) }),
  c3_eb_furn_vine_inlaid_silk_display_rack: Object.freeze({ mod: _p2Mod1, vs: 0.018, span: Object.freeze([88, 108, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.675, y: 0.0, z: -0.342 }), max: Object.freeze({ x: 0.675, y: 1.944, z: 0.342 }) }) }),
  c3_eb_inst_elderwood_pan_flute: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([64, 64, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0.0, z: -0.0225 }), max: Object.freeze({ x: 0.125, y: 0.295, z: 0.0225 }) }) }),
  c3_eb_wep_moonbeam_twin_leafblade: Object.freeze({ mod: _p3Mod1, vs: 0.007, span: Object.freeze([94, 18, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.252, y: 0.0, z: -0.1085 }), max: Object.freeze({ x: 0.252, y: 0.056, z: 0.1085 }) }) }),
  c3_eb_bld_canopy_herb_tea_house: Object.freeze({ mod: _p3s2Mod0, vs: 0.0625, span: Object.freeze([171, 152, 130]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3438, y: -1, z: -4.0625 }), max: Object.freeze({ x: 5.3438, y: 8.5, z: 4.0625 }) }), kineticParts: [{"node": "teahouse_moon_windchime", "mode": "rotate", "axis": [0, 0, 1], "pivot": [-0.4, 3.5, 4.4], "amplitude": 0.16, "speed": 1.05}, {"node": "teahouse_herb_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [3.4, 3.3, 4.5], "amplitude": 0.12, "speed": 0.78}], furnishingMeta: {"entryId": "c3_eb_bld_canopy_herb_tea_house", "roomType": "tea_house", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_teahouse_entrance", "role": "teahouse_main_entrance", "approachLocal": {"position": {"x": -0.4, "y": 0, "z": 5.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": -0.4, "y": 0, "z": 3.2}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.4, "y": 0, "z": 5.8}, "facingRad": 3.141592653589793}}, {"id": "sock_pergola_entrance", "role": "teahouse_pergola_entrance", "approachLocal": {"position": {"x": 6.2, "y": 0, "z": -0.2}, "facingRad": -1.5708}, "contactLocal": {"position": {"x": 4.3, "y": 0, "z": -0.2}, "facingRad": -1.5708}, "exitLocal": {"position": {"x": 6.6, "y": 0, "z": -0.2}, "facingRad": -1.5708}}, {"id": "sock_tea_brewing_hearth", "role": "herb_tea_brewing_station", "approachLocal": {"position": {"x": 0.4, "y": 0, "z": 0.3}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0.4, "y": 0, "z": -0.5}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0.4, "y": 0, "z": 0.7}, "facingRad": 3.141592653589793}}, {"id": "sock_moon_windchime", "role": "teahouse_windchime_control", "part": "teahouse_moon_windchime", "approachLocal": {"position": {"x": -0.4, "y": 0, "z": 5.2}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": -0.4, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.4, "y": 0, "z": 5.6}, "facingRad": 3.141592653589793}}, {"id": "sock_herb_sign", "role": "teahouse_herb_sign_control", "part": "teahouse_herb_sign", "approachLocal": {"position": {"x": 3.4, "y": 0, "z": 5.3}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 3.4, "y": 0, "z": 4.7}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 3.4, "y": 0, "z": 5.7}, "facingRad": 3.141592653589793}}]} }),
  c3_eb_bld_heartwood_moonwell_pavilion: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([108, 112, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -4.65, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 4.65, y: 10.7, z: 4.4 }) }), kineticParts: [{"node": "moonwell_orchid_chime", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [0, 4, 4], "amplitudeRad": 0.15, "frequencyHz": 0.36, "phaseRad": 0.3, "description": "Swinging silver-leaf and glowing orchid blossom wind chime suspended beneath the South heartwood portal arch."}], furnishingMeta: {"interactionSockets": [{"id": "sock_moonwell_south_portal", "kind": "door_entry", "label": "心木曲檐南向圣门", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_central_moonwell_spring", "kind": "water_trough", "label": "中庭月白莹石月井圣泉", "approachLocal": {"position": {"x": 0, "y": 0, "z": 1.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.6, "z": 1.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_starlight_brocade_loom", "kind": "workstation", "label": "二层星辉银叶织锦机", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": -2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 4.2, "z": -2.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": -1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_sanctum_incense_hearth", "kind": "hearth_light", "label": "东北月华焚香圣炉", "approachLocal": {"position": {"x": 2, "y": 0, "z": -2.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 2.7, "y": 0.5, "z": -2.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 1.8, "y": 0, "z": -2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_moon_rune_stele", "kind": "relic_clue", "label": "北龛翠枝月纹铭文碑", "approachLocal": {"position": {"x": 0, "y": 0, "z": -2.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 1.2, "z": -3.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": -2.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_orchid_chime_control", "kind": "mechanism_control", "label": "门廊兰花银叶风铃", "part": "moonwell_orchid_chime", "approachLocal": {"position": {"x": 0.8, "y": 0, "z": 4.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 3.5, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.8, "y": 0, "z": 4.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c3_eb_dish_chanterelle_blossom_clear_broth: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([62, 22, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.168, y: 0.09, z: 0.105 }) }) }),
  c3_eb_dish_honeyed_pinecone_berry_tart: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([54, 22, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.153, y: 0.09, z: 0.105 }) }) }),
  c3_eb_relic_ancient_bough_seed_lantern: Object.freeze({ mod: _p45Mod2, vs: 0.015, span: Object.freeze([36, 52, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1875, y: 0.0, z: -0.1725 }), max: Object.freeze({ x: 0.1875, y: 0.75, z: 0.1725 }) }) }),
  c3_eb_furn_moonstone_lotus_hanging_lamp: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([34, 92, 25]), bounds: Object.freeze({ min: Object.freeze({ x: -0.34, y: 0, z: -0.25 }), max: Object.freeze({ x: 0.34, y: 1.84, z: 0.25 }) }), interactionSockets: _w8aMod0.interactionSockets }),
});
import { applyWave15bV2Pack } from '../../wardrobe/wave15b_v2/wire.js';
import * as _w15bMod0 from '../../wardrobe/wave15b_v2/c3_eb_garment_antler_blossom_diadem.js';
import * as _w15bMod1 from '../../wardrobe/wave15b_v2/c3_eb_garment_silverleaf_evening_mantle.js';
const _WAVE15B_V2_OVERRIDES = Object.freeze({
  c3_eb_garment_antler_blossom_diadem: _w15bMod0,
  c3_eb_garment_silverleaf_evening_mantle: _w15bMod1,
});
export const pack = applyWave15bV2Pack(
  applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES),
  _WAVE15B_V2_OVERRIDES
);

export default pack;
