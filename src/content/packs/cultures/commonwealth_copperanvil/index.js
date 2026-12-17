/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/index.js
 * Track C Carbon Subagent C3-02 (`cultures/commonwealth_copperanvil`):
 * `pack_c3_culture_commonwealth_copperanvil` — 12 Copperanvil Dwarven Mountain
 * Commonwealth cultural micro-voxel assets conforming to AssetPackContract v1.
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  buildGreedyMicroVoxelMesh,
  buildLazyCopperanvilVisualHandle,
  computeSteppedBounds,
} from './copperanvilMesher.js';
import { COPPERANVIL_ASSET_SPECS } from './copperanvilCatalog.js';
import { upgradeCopperanvilEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_forged_bronze_carillon_horn.js';
import * as _p3Mod1 from './p3w_wep_mithril_inlaid_greataxe.js';
import * as _p3s2Mod0 from './p3b_c3_ca_bld_geothermal_malt_brewhouse.js';
import * as _p3s2Mod1 from './p3b_c3_ca_bld_stepped_gable_assay_guildhall.js';
import * as _p45Mod0 from './p5d_charcoal_rockboar_rib_skillet.js';
import * as _p45Mod1 from './p5d_oak_barrel_single_malt_stein.js';
import * as _p45Mod2 from './p5f_geothermal_slag_brazier_lamp.js';
import * as _p45Mod3 from './p5f_riveted_strongbox_vault_counter.js';
import * as _p45Mod4 from './p5r_ancestral_anvil_charter_tablet.js';

export const COPPERANVIL_POLITY_IDS = Object.freeze(['commonwealth_copperanvil']);

export const COPPERANVIL_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'QuestChainGraphBase',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const STOW_DIAG_QUAT = Object.freeze({
  x: 0,
  y: 0,
  z: Math.SQRT1_2,
  w: Math.SQRT1_2,
});

function makeSocketTransform(socketId, parentBoneId, position, rotation = IDENTITY_QUAT) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ ...position }),
    rotation,
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function buildBuildingMeta(spec, bounds, colliders) {
  const mc = spec.massingConfig;
  const floors = Object.freeze([
    Object.freeze({
      id: 1,
      domainId: 0,
      floorId: 0,
      ownerId: 1,
      bottomY: bounds.min.y,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 2,
      domainId: 0,
      floorId: 1,
      ownerId: 1,
      bottomY: 3.0,
      topY: 3.2,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `portal_front_${spec.id}`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ ...mc.doorPortalCenter }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: mc.doorClearWidthM,
      height: mc.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.5, z: 0 }),
        halfExtents: Object.freeze({
          x: mc.primaryWidthM * 0.45,
          y: 1.5,
          z: mc.primaryDepthM * 0.45,
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([101]),
      wallIds: Object.freeze([201, 202, 203, 204]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  return Object.freeze({
    buildingRole: mc.buildingRole,
    polityId: 'commonwealth_copperanvil',
    stories: mc.stories,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: mc.doorClearWidthM,
    doorClearHeightM: mc.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });
}

function buildFurnishingMeta(spec, colliders, iconRecipe) {
  const fc = spec.furnishingConfig;
  const socketId = `sock_${spec.id}_front`;
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: socketId,
      entityId: spec.id,
      floorId: 0,
      actionId: fc.interactionActionId,
      approachLocal: makeSocketTransform(socketId, 'root', { x: 0, y: 0, z: 0.85 }),
      contactLocal: makeSocketTransform(socketId, 'root', { x: 0, y: 0, z: 0.52 }),
      exitLocal: makeSocketTransform(socketId, 'root', { x: 0, y: 0, z: 0.95 }),
      actorAnchor: 'feet',
      approachRadius: 1.35,
      facingTolerance: 0.65,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  return Object.freeze({
    functionalSlotType: fc.functionalSlotType,
    footprintW: fc.footprintW,
    footprintD: fc.footprintD,
    heightM: fc.heightM,
    requiresFrontAccessClearance: fc.requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: Object.freeze({ ...fc.contributionSpec }),
    iconRecipe,
  });
}

function buildGarmentMeta(spec, iconRecipe) {
  const gc = spec.garmentConfig;
  return Object.freeze({
    slot: gc.slot,
    shellLayer: gc.shellLayer,
    shellOffsetMeters: gc.shellOffsetMeters,
    bodyMask: Object.freeze([...gc.bodyMask]),
    preserveMask: Object.freeze([...gc.preserveMask]),
    requiredBones: Object.freeze([...gc.requiredBones]),
    clearanceByRegion: Object.freeze({ ...gc.clearanceByRegion }),
    incompatibleTags: Object.freeze([...gc.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    defaultPrimaryDyeId: gc.defaultPrimaryDyeId,
    defaultSecondaryDyeId: gc.defaultSecondaryDyeId,
    collectionId: gc.collectionId,
    acquisitionChannels: Object.freeze([...gc.acquisitionChannels]),
    iconRecipe,
  });
}

function buildAttachmentProfile(spec, colliders) {
  const ac = spec.attachmentConfig;
  return Object.freeze({
    primarySocket: ac.primarySocket,
    primaryGrip: makeSocketTransform(ac.primarySocket, 'hand.R', ac.primaryPos, IDENTITY_QUAT),
    secondarySocket: ac.secondarySocket,
    secondaryGrip: makeSocketTransform(
      ac.secondarySocket,
      'hand.L',
      ac.secondaryPos,
      IDENTITY_QUAT
    ),
    stowSocket: ac.stowSocket,
    stowGrip: makeSocketTransform(
      ac.stowSocket,
      ac.stowParentBone,
      ac.stowPos,
      STOW_DIAG_QUAT
    ),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze(['HAND_R', 'HAND_L', 'BACK_CENTER']),
  });
}

function createCopperanvilInstance(entry, spec) {
  const basePayload = {
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    tags: entry.tags,
    icon: entry.iconRecipe.recipeId,
  };

  if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
    const mc = spec.massingConfig;
    return new ArchitecturalMassingAndDecayBase({
      ...basePayload,
      buildingRole: mc.buildingRole,
      voxelSize: spec.voxelSizeMeters,
      stories: mc.stories,
      massingTopology: mc.massingTopology,
      primaryWidthM: mc.primaryWidthM,
      primaryDepthM: mc.primaryDepthM,
      primaryWallHeightM: mc.primaryWallHeightM,
      foundationSkirtDepthM: mc.foundationSkirtDepthM,
    });
  }

  if (spec.baseClass === 'PlaceableInteriorFurnishingBase') {
    const fc = spec.furnishingConfig;
    return new PlaceableInteriorFurnishingBase({
      ...basePayload,
      functionalSlotType: fc.functionalSlotType,
      footprintW: fc.footprintW,
      footprintD: fc.footprintD,
      heightM: fc.heightM,
      voxelSize: spec.voxelSizeMeters,
      purchaseCostGp: fc.purchaseCostGp,
      requiresFrontAccessClearance: fc.requiresFrontAccessClearance,
      contributionSpec: fc.contributionSpec,
      buildVoxelMeshFn(variantSeed = 0) {
        return buildGreedyMicroVoxelMesh(spec.boxes, spec.voxelSizeMeters, { variantSeed });
      },
    });
  }

  if (spec.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
    return new MonsterCulinaryIngredientAndDishBase({
      ...basePayload,
      ...spec.culinaryConfig,
    });
  }

  if (spec.baseClass === 'QuestChainGraphBase') {
    return new QuestChainGraphBase({
      ...basePayload,
      ...spec.questConfig,
    });
  }

  // IsekaiRelicAndGuildArtifactBase (garments, weapons/instruments, S-rank ancestral relic)
  const inst = new IsekaiRelicAndGuildArtifactBase({
    ...basePayload,
    ...spec.relicConfig,
  });
  if (entry.garmentMeta) {
    inst.garmentMeta = entry.garmentMeta;
  }
  if (entry.attachmentProfile) {
    inst.attachmentProfile = entry.attachmentProfile;
  }
  return inst;
}

function createCopperanvilEntryDescriptor(spec) {
  const categoryCap = ASSET_BUDGETS[spec.category];
  const bounds = computeSteppedBounds(spec.boxes, spec.voxelSizeMeters);

  let colliders;
  if (spec.category === 'building' && spec.massingConfig) {
    const mc = spec.massingConfig;
    const dHalf = mc.doorClearWidthM * 0.5;
    const dCx = mc.doorPortalCenter.x;
    const dCz = mc.doorPortalCenter.z;
    const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
      Object.freeze({
        id: `col_${spec.id}_${suffix}`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag,
        bounds: Object.freeze({
          min: Object.freeze({ x: minX, y: minY, z: minZ }),
          max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
        }),
      });
    colliders = Object.freeze([
      mkCol('plinth', 'foundation_plinth', bounds.min.x, bounds.min.y, bounds.min.z, bounds.max.x, 0, bounds.max.z),
      mkCol('rear_body', 'wall_rear_body', bounds.min.x, 0, bounds.min.z, bounds.max.x, mc.primaryWallHeightM, dCz - 0.6),
      mkCol('front_left', 'wall_front_left', bounds.min.x, 0, dCz - 0.6, dCx - dHalf, mc.primaryWallHeightM, bounds.max.z),
      mkCol('front_right', 'wall_front_right', dCx + dHalf, 0, dCz - 0.6, bounds.max.x, mc.primaryWallHeightM, bounds.max.z),
      mkCol('door_lintel', 'wall_door_lintel', dCx - dHalf, mc.doorClearHeightM, dCz - 0.6, dCx + dHalf, mc.primaryWallHeightM, dCz + 0.4),
    ]);
  } else {
    const collider = Object.freeze({
      id: `col_${spec.id}`,
      kind: 'aabb',
      layerMask: spec.category === 'garment' || spec.category === 'dish_tableware' ? 2 : 1,
      isTrigger: spec.category === 'garment' || spec.category === 'dish_tableware',
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `copperanvil_${spec.category}_aabb`,
      bounds: Object.freeze({
        min: Object.freeze({
          x: bounds.min.x,
          y: spec.allowSubmergedBelowZero ? 0 : bounds.min.y,
          z: bounds.min.z,
        }),
        max: Object.freeze({ ...bounds.max }),
      }),
    });
    colliders = Object.freeze([collider]);
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: spec.category === 'building' ? 128 : 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: categoryCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives ?? (Array.isArray(spec.boxes) ? spec.boxes.length : 24),
    maxVertices: categoryCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: categoryCap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...spec.sharedMaterialKeys]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const entry = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'cultures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ ...bounds.min }),
      max: Object.freeze({ ...bounds.max }),
    }),
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return createCopperanvilInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildLazyCopperanvilVisualHandle(entry, spec, ctx);
    },
  };

  if (spec.allowSubmergedBelowZero === true) {
    entry.allowSubmergedBelowZero = true;
  }
  if (spec.category === 'building') {
    entry.buildingMeta = buildBuildingMeta(spec, bounds, colliders);
  }
  if (spec.category === 'furnishing') {
    const fm = buildFurnishingMeta(spec, colliders, iconRecipe);
    entry.furnishingMeta = fm;
    entry.interactionSockets = fm.interactionSockets;
  }
  if (spec.category === 'garment') {
    entry.garmentMeta = buildGarmentMeta(spec, iconRecipe);
  }
  if (spec.attachmentConfig) {
    entry.attachmentProfile = buildAttachmentProfile(spec, colliders);
  }

  return Object.freeze(entry);
}

const COPPERANVIL_ENTRIES = Object.freeze(
  COPPERANVIL_ASSET_SPECS.map(createCopperanvilEntryDescriptor).map(upgradeCopperanvilEntry)
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c3_culture_commonwealth_copperanvil',
  packVersion: '1.0.0',
  craftTier: 'v2_sculpted',
  domain: 'cultures',
  polityIds: COPPERANVIL_POLITY_IDS,
  baseClassesUsed: COPPERANVIL_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: COPPERANVIL_ENTRIES,
  async load(scope = null) {
    const instances = COPPERANVIL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedRecord = Object.freeze({
      packId: 'pack_c3_culture_commonwealth_copperanvil',
      entries: COPPERANVIL_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
      },
    });
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => loadedRecord.dispose());
    }
    return loadedRecord;
  },
  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of COPPERANVIL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalMassingAndDecayBase') {
        registry.registerArchitecturalMassingArchetype(inst);
      } else if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else if (entry.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
        registry.registerMonsterCulinaryEntry(inst);
      } else if (entry.baseClass === 'QuestChainGraphBase') {
        registry.registerQuestChain(inst);
      } else {
        registry.registerIsekaiRelicOrArtifact(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_ca_inst_forged_bronze_carillon_horn: Object.freeze({ mod: _p3Mod0, vs: 0.007, span: Object.freeze([64, 50, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.21, y: 0.0, z: -0.0805 }), max: Object.freeze({ x: 0.21, y: 0.315, z: 0.0805 }) }) }),
  c3_ca_wep_mithril_inlaid_greataxe: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([76, 196, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.268, y: 0.0, z: -0.044 }), max: Object.freeze({ x: 0.268, y: 1.536, z: 0.044 }) }) }),
  c3_ca_bld_geothermal_malt_brewhouse: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([152, 136, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -5.28, y: 0.0, z: -4.4 }), max: Object.freeze({ x: 5.28, y: 10.0, z: 4.4 }) }), kineticParts: [{"id": "gable_geothermal_cooling_fan", "node": "brewhouse_cooling_fan_wheel", "kind": "spin", "axis": [0, 0, 1], "pivot": [-0.4, 7.52, 3.36], "speedRadPerSec": 1.4}, {"id": "porch_steam_pressure_needle", "node": "brewhouse_steam_gauge_needle", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [1.2, 1.92, 3.44], "amplitudeRad": 0.45, "speedRadPerSec": 0.9}, {"id": "kettle_steam_vent_cowl", "node": "brewhouse_vent_cowl_spinner", "kind": "spin", "axis": [0, 1, 0], "pivot": [4.48, 6.56, -0.24], "speedRadPerSec": 0.65}], furnishingMeta: {"category": "geothermal_malt_brewhouse", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_south_brewhouse_portal", "kind": "portal", "position": {"x": -0.4, "y": 0.16, "z": 3.52}, "approachLocal": {"position": {"x": -0.4, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": -0.4, "y": 0.16, "z": 3.36}}, "exitLocal": {"position": {"x": -0.4, "y": 0.16, "z": 2.4}}, "facingDeg": 180}, {"id": "sock_cooling_fan_switch", "kind": "control", "position": {"x": -0.4, "y": 3.28, "z": 2.24}, "approachLocal": {"position": {"x": -0.4, "y": 3.28, "z": 1.84}}, "contactLocal": {"position": {"x": -0.4, "y": 3.28, "z": 2.32}}, "exitLocal": {"position": {"x": -0.4, "y": 3.28, "z": 1.84}}, "facingDeg": 0}, {"id": "sock_steam_gauge_valve", "kind": "control", "position": {"x": 1.2, "y": 0.16, "z": 3.84}, "approachLocal": {"position": {"x": 1.2, "y": 0.16, "z": 4.32}}, "contactLocal": {"position": {"x": 1.2, "y": 0.16, "z": 3.68}}, "exitLocal": {"position": {"x": 1.2, "y": 0.16, "z": 4.32}}, "facingDeg": 180}, {"id": "sock_kettle_vent_lever", "kind": "control", "position": {"x": 2.72, "y": 3.28, "z": -0.24}, "approachLocal": {"position": {"x": 2.24, "y": 3.28, "z": -0.24}}, "contactLocal": {"position": {"x": 2.8, "y": 3.28, "z": -0.24}}, "exitLocal": {"position": {"x": 2.24, "y": 3.28, "z": -0.24}}, "facingDeg": 90}, {"id": "sock_mash_brewing_station", "kind": "station", "position": {"x": 1.04, "y": 0.16, "z": -0.24}, "approachLocal": {"position": {"x": 0.56, "y": 0.16, "z": -0.24}}, "contactLocal": {"position": {"x": 1.12, "y": 0.16, "z": -0.24}}, "exitLocal": {"position": {"x": 0.56, "y": 0.16, "z": -0.24}}, "facingDeg": 90}]} }),
  c3_ca_bld_stepped_gable_assay_guildhall: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([140, 126, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.75, y: 0.0, z: -5.35 }), max: Object.freeze({ x: 5.75, y: 12.1, z: 5.35 }) }), kineticParts: [{"node": "assay_scale_beam", "mode": "rotate", "axis": [0, 0, 1], "pivot": [0, 9, 5], "speed": 0.42, "amplitude": 0.08, "phase": 0.2, "description": "南立面阶梯山墙黄铜天平徽记摆梁"}, {"node": "assay_vault_cogwheel", "mode": "rotate", "axis": [0, 0, 1], "pivot": [0, 5.2, -4.2], "speed": 0.65, "amplitude": 0.78, "phase": 0, "description": "二层北墙黄铜铆接金库锁闭齿轮门盘"}], furnishingMeta: {"category": "civic_assay_guildhall", "interactionSockets": [{"id": "sock_south_main_portal", "label": "南立面玄武岩拱门主入口", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.6}}, "contactLocal": {"position": {"x": 0, "y": 1.3, "z": 4.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4}}}, {"id": "sock_east_service_door", "label": "东侧矿石运入次入口", "approachLocal": {"position": {"x": 6.2, "y": 0, "z": 2}}, "contactLocal": {"position": {"x": 5.4, "y": 1.2, "z": 2}}, "exitLocal": {"position": {"x": 4.6, "y": 0, "z": 2}}}, {"id": "sock_cupellation_furnace", "label": "后翼地热试金熔炼高炉", "approachLocal": {"position": {"x": 0, "y": 0, "z": -3.2}}, "contactLocal": {"position": {"x": 0, "y": 1, "z": -4}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": -3}}}, {"id": "sock_bullion_weighing_counter", "label": "一楼胡桃木验金称重柜台", "approachLocal": {"position": {"x": 0.7, "y": 0, "z": 2.4}}, "contactLocal": {"position": {"x": 0.7, "y": 1.1, "z": 1.8}}, "exitLocal": {"position": {"x": 0.7, "y": 0, "z": 2.6}}}, {"id": "sock_vault_cogwheel_control", "label": "二楼金库黄铜齿轮转盘", "part": "assay_vault_cogwheel", "approachLocal": {"position": {"x": 0, "y": 3.8, "z": -3.4}}, "contactLocal": {"position": {"x": 0, "y": 5.2, "z": -4.1}}, "exitLocal": {"position": {"x": 0, "y": 3.8, "z": -3.2}}}, {"id": "sock_gable_scale_beam", "label": "山墙黄铜天平徽记校衡机构", "part": "assay_scale_beam", "approachLocal": {"position": {"x": 0, "y": 3.8, "z": 4}}, "contactLocal": {"position": {"x": 0, "y": 9, "z": 5}}, "exitLocal": {"position": {"x": 0, "y": 3.8, "z": 3.8}}}]} }),
  c3_ca_dish_charcoal_rockboar_rib_skillet: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([68, 34, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.162, y: 0.108, z: 0.111 }) }) }),
  c3_ca_dish_oak_barrel_single_malt_stein: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 36, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.144, y: 0.204, z: 0.096 }) }) }),
  c3_ca_furn_geothermal_slag_brazier_lamp: Object.freeze({ mod: _p45Mod2, vs: 0.016, span: Object.freeze([55, 110, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -0.376, y: 0.0, z: -0.376 }), max: Object.freeze({ x: 0.376, y: 1.728, z: 0.376 }) }) }),
  c3_ca_furn_riveted_strongbox_vault_counter: Object.freeze({ mod: _p45Mod3, vs: 0.02, span: Object.freeze([98, 78, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.94, y: 0.0, z: -0.42 }), max: Object.freeze({ x: 0.94, y: 1.54, z: 0.42 }) }) }),
  c3_ca_relic_ancestral_anvil_charter_tablet: Object.freeze({ mod: _p45Mod4, vs: 0.012, span: Object.freeze([56, 62, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.288, y: 0.0, z: -0.15 }), max: Object.freeze({ x: 0.288, y: 0.696, z: 0.15 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
