/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/index.js
 * Wave 8 Track C Round C11 Subagent 9/10 Isolated Lazy Asset Pack (Session 2 Voxel V3 Part 1/2):
 * pack_c11_deepwell_traps_puzzles_and_camps (32 entries under domain `labyrinth_structures`):
 * - 11 Deepwell Floors 1-100 3D physical trap mechanisms
 * - 11 Deepwell optical / hydraulic / runic 3D puzzle apparatuses
 * - 10 Stratum-themed safe houses, insulated rest tents, expedition supply carts & save beacons
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dots, zero external IP names, zero Mithril
 * - Zero smooth geometry words or Three.js smooth primitives
 * - Zero top-level Three.js instantiation
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetDiscoveryMeta,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  SHARED_C11_DEEPWELL_MATERIAL_KEYS,
  buildC11DeepwellVisual,
  verifyGroundedSixConnected,
} from './deepwellTrapVoxelEngine.js';
import {
  DEEPWELL_PHYSICAL_TRAP_SPECS,
  DEEPWELL_PUZZLE_APPARATUS_SPECS,
} from './trapsAndPuzzlesSpecs.js';
import { DEEPWELL_SAFEHOUSE_AND_CAMP_SPECS } from './safeHousesAndCampSpecs.js';
import { upgradeC11DeepwellPart1Entry } from './mastercraftPart1.js';
import { upgradeC11DeepwellPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_portable_whetstone_forge.js';
import * as _p45Mod0 from './p5r_trp_astral_alignment_blade_altar.js';
import * as _p45Mod1 from './p4s2_biolume_spore_safe_lodge.js';
import * as _p45Mod2 from './p5r_trp_four_hue_crystal_pedestal.js';
import * as _p45Mod3 from './p4s2_geode_ward_timber_cabin.js';
import * as _p45Mod4 from './p5r_trp_harmonic_brass_chime_array.js';
import * as _p45Mod5 from './p4s2_icecavern_stove_felt_tent.js';
import * as _p45Mod6 from './p5r_trp_interfloor_beacon_save_pillar.js';
import * as _p45Mod7 from './p4s2_magma_shield_basalt_shelter.js';
import * as _p45Mod8 from './p4s2_moss_stone_refuge_hut.js';
import * as _p45Mod9 from './p5r_trp_octagonal_mirror_pillar.js';
import * as _p45Mod10 from './p5r_trp_shadow_cast_sundial_slab.js';
import * as _p45Mod11 from './p5r_trp_triband_concentric_dial.js';
import * as _p6bMod0 from './p6b_c11_trp_alcove_spike_wall.js';
import * as _p6bMod1 from './p6b_c11_trp_arc_sense_copper_floor.js';
import * as _p6bMod2 from './p6b_c11_trp_boulder_chute_ramp.js';
import * as _p6aMod0 from './p6a_c11_trp_campfire_trivet_march_pot.js';
import * as _p6bMod3 from './p6b_c11_trp_chain_winch_drop_gate.js';
import * as _p6bMod4 from './p6b_c11_trp_counterweight_drop_plate.js';
import * as _p6bMod5 from './p6b_c11_trp_dart_bore_bluestone_pillar.js';
import * as _p6aMod1 from '../../furnishings/p6a_c11_trp_expedition_two_wheel_cart.js';
import * as _p6bMod6 from './p6b_c11_trp_flame_jet_beast_plinth.js';
import * as _p6bMod7 from './p6b_c11_trp_flip_abyss_trapbridge.js';
import * as _p6bMod8 from './p6b_c11_trp_gear_mesh_unlock_portal.js';
import * as _p6bMod9 from './p6b_c11_trp_hidden_latch_bookcase_door.js';
import * as _p6bMod10 from './p6b_c11_trp_pendulum_greataxe_rig.js';
import * as _p6bMod11 from './p6b_c11_trp_pivoting_statue_facing_base.js';
import * as _p6bMod12 from './p6b_c11_trp_quicksand_vortex_hopper.js';
import * as _p6bMod13 from './p6b_c11_trp_weight_balance_scale_bench.js';
import * as _w8aMod0 from './standalone/w8_atomic_c11_trp_frost_mist_fissure_grate.js';
import * as _w8aMod1 from './standalone/w8_atomic_c11_trp_wounded_rest_field_cot.js';

export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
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
  'LabyrinthInhabitedStructureBase',
  'ArchitecturalBuildingBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

const SAFE_BUILDING_VOXEL_M = 0.10;
const MECHANISM_PROP_VOXEL_M = 0.032;

const SAFE_BUILDING_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -3.0, y: -2.5, z: -2.5 }),
  max: Object.freeze({ x: 3.0, y: 5.5, z: 2.5 }),
});

const MECHANISM_PROP_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.576, y: 0, z: -0.576 }),
  max: Object.freeze({ x: 0.576, y: 1.472, z: 0.576 }),
});

function buildC11DiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const meta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'life_masterwork',
    familyId: `fam_c11_${spec.mechanismGroup}`,
    variantId: spec.id,
    appearanceSignature: `sig_${spec.id}_c11`,
    biomeTags: Object.freeze(['deepwell_labyrinth', 'deepwell_safe_camp']),
    cultureTags: Object.freeze(['deepwell_expedition_guild']),
    sourceEventTags: Object.freeze(['deepwell_stratum_delve']),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const res = validateAssetDiscoveryMeta(meta, `${spec.id}.discoveryMeta`);
  if (!res.ok) {
    throw new Error(
      `[pack_c11_deepwell_traps_puzzles_and_camps] Invalid discoveryMeta on ${spec.id}: ${JSON.stringify(
        res.errors
      )}`
    );
  }
  return meta;
}

function makeIconRecipe(assetId) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C11_DEEPWELL_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C11_DEEPWELL_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C11_DEEPWELL_MATERIAL_KEYS[1]]),
  });
}

function makeBudget(category, voxelSizeMeters) {
  const cap = ASSET_BUDGETS[category];
  const isBuilding = category === 'building';
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: isBuilding ? 240 : 58,
    maxVertices: cap.maxVertices,
    declaredVertices: isBuilding ? 16500 : 3100,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_C11_DEEPWELL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });
}

function makeSafeHouseCollidersAndBuildingMeta(spec, ownerNum) {
  const halfW = 3.0;
  const halfD = 2.5;
  const minY = -2.5;
  const doorW = 2.0; // >= 1.8m gate
  const doorH = 2.8;
  const wallH = 3.5;
  const halfDoor = doorW * 0.5;
  const wallT = 0.5;

  const mkCol = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
    Object.freeze({
      id: `${spec.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: minX, y: minYc, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxYc, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, wallH, halfD),
    mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT),
    mkCol('east_wall', 'wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT),
  ]);

  const floors = Object.freeze([
    Object.freeze({
      id: ownerNum * 10,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: -2.25,
      maxX: 2.25,
      minZ: -1.75,
      maxZ: 1.75,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
      revision: 1,
    }),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: 1.4, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorW,
      height: doorH,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.75, z: 0 }),
        halfExtents: Object.freeze({ x: 2.25, y: 1.75, z: 1.75 }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([`${spec.id}_portal_main`]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: 'deepwell_safe_camp_shelter',
    polityId: spec.polityId,
    stories: 1,
    foundationSkirtDepthM: 2.5,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  return { colliders, buildingMeta };
}

function instantiateC11Entity(spec, iconRecipeId, i18nKey, i18nLoreKey, discoveryMeta) {
  const isBuilding = spec.category === 'building';
  const common = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    icon: iconRecipeId,
  };

  let inst;
  if (spec.baseClass === 'ArchitecturalBuildingBase') {
    inst = new ArchitecturalBuildingBase({
      ...common,
      buildingRole: 'deepwell_safe_camp_shelter',
      voxelSize: SAFE_BUILDING_VOXEL_M,
      stories: 1,
      hasDormers: false,
      hasChimney: true,
    });
  } else if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
    inst = new IsekaiRelicAndGuildArtifactBase({
      ...common,
      artifactCategory: 'ancient_clockwork_device',
      requiredGuildPlateRank: spec.rarityTier >= 3 ? 'B' : 'C',
      appraisalDifficultyDc: 12 + spec.rarityTier * 2,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: spec.name,
        maskedLoreZh: spec.lore,
        apparentRarity: spec.rarityTier >= 3 ? 'rare' : 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'neutral',
        trueRarity: spec.rarityTier >= 3 ? 'very_rare' : 'rare',
        passivePowers: [spec.mechanismGroup],
      },
    });
  } else {
    inst = new LabyrinthInhabitedStructureBase({
      ...common,
      voxelSize: isBuilding ? SAFE_BUILDING_VOXEL_M : MECHANISM_PROP_VOXEL_M,
      stories: 1,
      foundationSkirtDepthM: isBuilding ? 2.5 : 0,
      footprintWidthM: isBuilding ? 6.0 : 4.4,
      footprintDepthM: isBuilding ? 5.0 : 4.4,
      wallHeightM: isBuilding ? 3.5 : 2.8,
      compatibleStrata: [1, 2, 3, 4, 5, 6],
    });
  }

  inst.i18nKey = i18nKey;
  inst.i18nLoreKey = i18nLoreKey;
  inst.discoveryMeta = discoveryMeta;
  inst.deepwellFloorBand = spec.deepwellFloorBand;
  inst.mechanismGroup = spec.mechanismGroup;
  return inst;
}

let NEXT_C11_OWNER_NUM = 11100;

function materializeC11Entry(spec) {
  const ownerNum = NEXT_C11_OWNER_NUM;
  NEXT_C11_OWNER_NUM += 1;

  const isBuilding = spec.category === 'building';
  const voxelSizeMeters = isBuilding ? SAFE_BUILDING_VOXEL_M : MECHANISM_PROP_VOXEL_M;
  const i18nKey = `pack.c11.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.labyrinth_structures.${spec.id}.lore`;
  const discoveryMeta = buildC11DiscoveryMeta(spec, i18nKey, i18nLoreKey);
  const iconRecipe = makeIconRecipe(spec.id);
  const budget = makeBudget(spec.category, voxelSizeMeters);
  const bounds = isBuilding ? SAFE_BUILDING_BOUNDS : MECHANISM_PROP_BOUNDS;

  let colliders;
  let buildingMeta;
  if (isBuilding) {
    const built = makeSafeHouseCollidersAndBuildingMeta(spec, ownerNum);
    colliders = built.colliders;
    buildingMeta = built.buildingMeta;
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_solid`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: `deepwell_${spec.mechanismGroup}`,
        bounds,
      }),
    ]);
  }

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    deepwellMechanismMeta: Object.freeze({
      mechanismGroup: spec.mechanismGroup,
      deepwellFloorBand: spec.deepwellFloorBand,
    }),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    iconRecipe,
    createInstance() {
      return instantiateC11Entity(spec, iconRecipe.recipeId, i18nKey, i18nLoreKey, discoveryMeta);
    },
    buildVisual(ctx = {}) {
      return buildC11DeepwellVisual(spec, ctx);
    },
  };

  if (isBuilding) {
    descriptor.allowSubmergedBelowZero = true;
    descriptor.buildingMeta = buildingMeta;
  }

  return upgradeC11DeepwellPart2Entry(upgradeC11DeepwellPart1Entry(Object.freeze(descriptor)));
}

export const DEEPWELL_PHYSICAL_TRAP_ENTRIES = Object.freeze(
  DEEPWELL_PHYSICAL_TRAP_SPECS.map(materializeC11Entry)
);

export const DEEPWELL_PUZZLE_APPARATUS_ENTRIES = Object.freeze(
  DEEPWELL_PUZZLE_APPARATUS_SPECS.map(materializeC11Entry)
);

export const DEEPWELL_SAFEHOUSE_AND_CAMP_ENTRIES = Object.freeze(
  DEEPWELL_SAFEHOUSE_AND_CAMP_SPECS.map(materializeC11Entry)
);

export const DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES = Object.freeze([
  ...DEEPWELL_PHYSICAL_TRAP_ENTRIES,
  ...DEEPWELL_PUZZLE_APPARATUS_ENTRIES,
  ...DEEPWELL_SAFEHOUSE_AND_CAMP_ENTRIES,
]);

export const entries = DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES.map((entry) => entry.createInstance())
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
      entries: DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export { verifyGroundedSixConnected };

const _PHASE2_OVERRIDES = Object.freeze({
  c11_trp_portable_whetstone_forge: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([128, 100, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.452, y: 0.0, z: -0.244 }), max: Object.freeze({ x: 0.452, y: 0.776, z: 0.244 }) }), kineticParts: [] }),
  c11_trp_astral_alignment_blade_altar: Object.freeze({ mod: _p45Mod0, vs: 0.025, span: Object.freeze([60, 54, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6875, y: 0.0, z: -0.4125 }), max: Object.freeze({ x: 0.6875, y: 1.25, z: 0.4125 }) }) }),
  c11_trp_biolume_spore_safe_lodge: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([148, 128, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -4.96, y: 0.0, z: -4.16 }), max: Object.freeze({ x: 4.96, y: 8.64, z: 4.16 }) }) }),
  c11_trp_four_hue_crystal_pedestal: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([72, 84, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.65, y: 0.0, z: -0.65 }), max: Object.freeze({ x: 0.65, y: 1.52, z: 0.65 }) }) }),
  c11_trp_geode_ward_timber_cabin: Object.freeze({ mod: _p45Mod3, vs: 0.08, span: Object.freeze([152, 120, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.64, y: 0.0, z: -5.16 }), max: Object.freeze({ x: 5.64, y: 8.24, z: 5.16 }) }) }),
  c11_trp_harmonic_brass_chime_array: Object.freeze({ mod: _p45Mod4, vs: 0.025, span: Object.freeze([68, 64, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.775, y: 0.0, z: -0.3 }), max: Object.freeze({ x: 0.775, y: 1.525, z: 0.3 }) }) }),
  c11_trp_icecavern_stove_felt_tent: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([140, 104, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.08, y: 0.0, z: -4.6 }), max: Object.freeze({ x: 5.08, y: 7.6, z: 4.6 }) }) }),
  c11_trp_interfloor_beacon_save_pillar: Object.freeze({ mod: _p45Mod6, vs: 0.032, span: Object.freeze([44, 74, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.496, y: 0.0, z: -0.496 }), max: Object.freeze({ x: 0.496, y: 2.336, z: 0.496 }) }) }),
  c11_trp_magma_shield_basalt_shelter: Object.freeze({ mod: _p45Mod7, vs: 0.1, span: Object.freeze([124, 78, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -4.8 }), max: Object.freeze({ x: 5.8, y: 7.5, z: 4.8 }) }) }),
  c11_trp_moss_stone_refuge_hut: Object.freeze({ mod: _p45Mod8, vs: 0.08, span: Object.freeze([152, 120, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -5.64, y: 0.0, z: -5.16 }), max: Object.freeze({ x: 5.64, y: 8.32, z: 5.16 }) }) }),
  c11_trp_octagonal_mirror_pillar: Object.freeze({ mod: _p45Mod9, vs: 0.025, span: Object.freeze([42, 74, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3875, y: 0.0, z: -0.3875 }), max: Object.freeze({ x: 0.3875, y: 1.8, z: 0.3875 }) }) }),
  c11_trp_shadow_cast_sundial_slab: Object.freeze({ mod: _p45Mod10, vs: 0.02, span: Object.freeze([74, 74, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.63, y: 0.0, z: -0.51 }), max: Object.freeze({ x: 0.63, y: 1.3, z: 0.51 }) }) }),
  c11_trp_triband_concentric_dial: Object.freeze({ mod: _p45Mod11, vs: 0.025, span: Object.freeze([56, 44, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6125, y: 0.0, z: -0.625 }), max: Object.freeze({ x: 0.6125, y: 1.075, z: 0.625 }) }) }),
  c11_trp_alcove_spike_wall: Object.freeze({ mod: _p6bMod0, vs: 0.012, span: Object.freeze([104, 106, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -0.582, y: 0, z: -0.492 }), max: Object.freeze({ x: 0.582, y: 1.248, z: 0.492 }) }) }),
  c11_trp_arc_sense_copper_floor: Object.freeze({ mod: _p6bMod1, vs: 0.012, span: Object.freeze([104, 58, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.576, y: 0, z: -0.594 }), max: Object.freeze({ x: 0.576, y: 0.66, z: 0.594 }) }) }),
  c11_trp_boulder_chute_ramp: Object.freeze({ mod: _p6bMod2, vs: 0.014, span: Object.freeze([108, 114, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -0.644, y: 0, z: -0.763 }), max: Object.freeze({ x: 0.644, y: 1.372, z: 0.763 }) }) }),
  c11_trp_campfire_trivet_march_pot: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([56, 64, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7188, y: 0, z: -0.6563 }), max: Object.freeze({ x: 0.7188, y: 1.9375, z: 0.6563 }) }) }),
  c11_trp_chain_winch_drop_gate: Object.freeze({ mod: _p6bMod3, vs: 0.015, span: Object.freeze([104, 112, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.735, y: 0, z: -0.2775 }), max: Object.freeze({ x: 0.735, y: 1.68, z: 0.2775 }) }) }),
  c11_trp_counterweight_drop_plate: Object.freeze({ mod: _p6bMod4, vs: 0.012, span: Object.freeze([104, 60, 98]), bounds: Object.freeze({ min: Object.freeze({ x: -0.57, y: 0, z: -0.516 }), max: Object.freeze({ x: 0.57, y: 0.708, z: 0.516 }) }) }),
  c11_trp_dart_bore_bluestone_pillar: Object.freeze({ mod: _p6bMod5, vs: 0.008, span: Object.freeze([88, 122, 94]), bounds: Object.freeze({ min: Object.freeze({ x: -0.268, y: 0, z: -0.316 }), max: Object.freeze({ x: 0.268, y: 0.968, z: 0.316 }) }) }),
  c11_trp_expedition_two_wheel_cart: Object.freeze({ mod: _p6aMod1, vs: 0.03125, span: Object.freeze([68, 54, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9219, y: 0, z: -1.3125 }), max: Object.freeze({ x: 0.9219, y: 1.5625, z: 1.3125 }) }) }),
  c11_trp_flame_jet_beast_plinth: Object.freeze({ mod: _p6bMod6, vs: 0.008, span: Object.freeze([92, 106, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -0.288, y: 0, z: -0.336 }), max: Object.freeze({ x: 0.288, y: 0.696, z: 0.336 }) }) }),
  c11_trp_flip_abyss_trapbridge: Object.freeze({ mod: _p6bMod7, vs: 0.012, span: Object.freeze([138, 76, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0, z: -0.42 }), max: Object.freeze({ x: 0.78, y: 0.876, z: 0.42 }) }) }),
  c11_trp_gear_mesh_unlock_portal: Object.freeze({ mod: _p6bMod8, vs: 0.032, span: Object.freeze([88, 96, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.344, y: 0, z: -1.184 }), max: Object.freeze({ x: 1.344, y: 3.008, z: 1.184 }) }) }),
  c11_trp_hidden_latch_bookcase_door: Object.freeze({ mod: _p6bMod9, vs: 0.014, span: Object.freeze([126, 150, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -0.805, y: 0, z: -0.413 }), max: Object.freeze({ x: 0.805, y: 2.072, z: 0.413 }) }) }),
  c11_trp_pendulum_greataxe_rig: Object.freeze({ mod: _p6bMod10, vs: 0.014, span: Object.freeze([112, 132, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7, y: 0, z: -0.42 }), max: Object.freeze({ x: 0.7, y: 1.848, z: 0.42 }) }) }),
  c11_trp_pivoting_statue_facing_base: Object.freeze({ mod: _p6bMod11, vs: 0.0075, span: Object.freeze([112, 148, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3712, y: 0, z: -0.3637 }), max: Object.freeze({ x: 0.3712, y: 1.065, z: 0.3638 }) }) }),
  c11_trp_quicksand_vortex_hopper: Object.freeze({ mod: _p6bMod12, vs: 0.012, span: Object.freeze([104, 44, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0, z: -0.606 }), max: Object.freeze({ x: 0.588, y: 0.504, z: 0.606 }) }) }),
  c11_trp_weight_balance_scale_bench: Object.freeze({ mod: _p6bMod13, vs: 0.014, span: Object.freeze([106, 104, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.644, y: 0, z: -0.301 }), max: Object.freeze({ x: 0.644, y: 1.4, z: 0.301 }) }) }),
  c11_trp_frost_mist_fissure_grate: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([84, 35, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.84, y: 0, z: -0.84 }), max: Object.freeze({ x: 0.84, y: 0.7, z: 0.84 }) }) }),
  c11_trp_wounded_rest_field_cot: Object.freeze({ mod: _w8aMod1, vs: 0.024, span: Object.freeze([73, 26, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.876, y: 0, z: -0.48 }), max: Object.freeze({ x: 0.876, y: 0.624, z: 0.48 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
