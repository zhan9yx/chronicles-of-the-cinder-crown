/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/index.js
 * Track C Carbon Subagent C4-02 (`cultures/copperanvil_deepforge_railworks`):
 * `pack_c4_culture_copperanvil_deepforge_railworks` — 12 Copperanvil Deepforge
 * Railworks & Master Foundry micro-voxel assets conforming to AssetPackContract v1.
 */

import {
  ArchitecturalMassingAndDecayBase,
  ArticulatedCreatureSculptBase,
  HiredNpcStaffContractBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  animateArticulatedGolemRig,
  buildArticulatedGolemRig,
  buildGreedyMicroVoxelMesh,
  buildLazyDeepforgeVisualHandle,
  computeSteppedBounds,
} from './deepforgeMesher.js';
import { DEEPFORGE_ASSET_SPECS } from './deepforgeCatalog.js';
import { upgradeDeepforgeEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_resonant_basalt_lithophone.js';
import * as _p3Mod1 from './p3f_steam_slag_furnace_golem.js';
import * as _p3Mod2 from './p3w_wep_runic_forge_maul_hammer.js';
import * as _p45Mod0 from './p5d_coal_baked_mushroom_meat_pasty.js';
import * as _p45Mod1 from './p5d_molten_cheese_stout_fondue_pot.js';
import * as _p45Mod2 from './p5f_double_horn_mithril_anvil_station.js';
import * as _p45Mod3 from './p5b_minecart_turntable_switchhouse.js';
import * as _p6aMod0 from './p6a_c4_ca_staff_master_assay_forgesmith.js';

export const DEEPFORGE_POLITY_IDS = Object.freeze(['commonwealth_copperanvil']);

export const DEEPFORGE_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'LabyrinthInhabitedStructureBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'ArticulatedCreatureSculptBase',
  'HiredNpcStaffContractBase',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const STOW_DIAG_QUAT = Object.freeze({
  x: 0,
  y: 0,
  z: Math.SQRT1_2,
  w: Math.SQRT1_2,
});

function roundDim(n, minVal = 0.2) {
  return Math.max(minVal, Math.round(n * 1e4) / 1e4);
}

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
  const isLab = Boolean(spec.labyrinthConfig);
  const cfg = isLab ? spec.labyrinthConfig : spec.massingConfig;
  const stories = isLab ? 1 : cfg.stories;
  const buildingRole = isLab ? 'minecart_turntable_switchhouse' : cfg.buildingRole;
  const widthM = isLab ? cfg.footprintWidthM : cfg.primaryWidthM;
  const depthM = isLab ? cfg.footprintDepthM : cfg.primaryDepthM;

  const floorList = [
    Object.freeze({
      id: 1,
      domainId: isLab ? 1 : 0,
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
  ];

  if (stories > 1) {
    floorList.push(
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
      })
    );
  }

  const portalId = `portal_front_${spec.id}`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ ...cfg.doorPortalCenter }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: cfg.doorClearWidthM,
      height: cfg.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.5, z: isLab ? -1.8 : 0 }),
        halfExtents: Object.freeze({
          x: widthM * 0.42,
          y: 1.5,
          z: depthM * 0.38,
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([101]),
      wallIds: Object.freeze([201, 202, 203, 204]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  return Object.freeze({
    buildingRole,
    polityId: 'commonwealth_copperanvil',
    stories,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: cfg.doorClearWidthM,
    doorClearHeightM: cfg.doorClearHeightM,
    floors: Object.freeze(floorList),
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
      approachLocal: makeSocketTransform(socketId, 'root', { x: 0, y: 0, z: 0.8 }),
      contactLocal: makeSocketTransform(socketId, 'root', { x: 0, y: 0, z: 0.48 }),
      exitLocal: makeSocketTransform(socketId, 'root', { x: 0, y: 0, z: 0.92 }),
      actorAnchor: 'feet',
      approachRadius: 1.3,
      facingTolerance: 0.65,
      alignDuration: 0.2,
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
    primaryGrip: makeSocketTransform(
      ac.primarySocket,
      ac.primaryBone || 'hand.R',
      ac.primaryPos,
      IDENTITY_QUAT
    ),
    secondarySocket: ac.secondarySocket,
    secondaryGrip: makeSocketTransform(
      ac.secondarySocket,
      ac.secondaryBone || 'hand.L',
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

function buildCreatureMeta(spec, bounds, colliders) {
  const cc = spec.creatureConfig;
  const width = bounds.max.x - bounds.min.x;
  const height = bounds.max.y - bounds.min.y;
  const depth = bounds.max.z - bounds.min.z;

  const bodyProfile = Object.freeze({
    raceId: spec.id,
    stature: roundDim(height, 0.5),
    shoulderWidth: roundDim(width * 0.65, 0.3),
    chestDepth: roundDim(depth * 0.5, 0.25),
    waistWidth: roundDim(width * 0.52, 0.25),
    hipWidth: roundDim(width * 0.55, 0.25),
    armLength: roundDim(height * 0.42, 0.25),
    legLength: roundDim(height * 0.38, 0.25),
    headScale: 1,
    footPlaneY: 0,
  });

  const sockets = Object.freeze([
    makeSocketTransform('chest', 'chest', { x: 0, y: roundDim(height * 0.52, 0.3), z: 0 }),
    makeSocketTransform('head', 'head', { x: 0, y: roundDim(height * 0.85, 0.4), z: 0 }),
  ]);

  return Object.freeze({
    rigCategory: cc.rigCategory,
    sizeTier: cc.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    bodyProfile,
    sockets,
    colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze(['idle', 'walk', 'attack', 'stagger', 'defeat']),
  });
}

function createDeepforgePolymorphicInstance(entry, spec) {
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

  if (spec.baseClass === 'LabyrinthInhabitedStructureBase') {
    const lc = spec.labyrinthConfig;
    return new LabyrinthInhabitedStructureBase({
      ...basePayload,
      voxelSize: spec.voxelSizeMeters,
      stories: 1,
      structureArchetype: lc.structureArchetype,
      compatibleStrata: lc.compatibleStrata,
      foundationSkirtDepthM: lc.foundationSkirtDepthM,
      footprintWidthM: lc.footprintWidthM,
      footprintDepthM: lc.footprintDepthM,
      wallHeightM: lc.wallHeightM,
      leftBehindJournals: [
        {
          slotId: `${entry.id}_switch_journal`,
          titleZh: lc.journalTitleZh,
          authorRoleZh: lc.journalAuthorZh,
          localOffset: { x: 1.4, y: 0.9, z: -2.0 },
          unlockedRecipeId: 'c4_ca_dish_coal_baked_mushroom_meat_pasty',
          excerptZh: lc.journalExcerptZh,
        },
      ],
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
      buildVoxelMeshFn() {
        return buildGreedyMicroVoxelMesh(spec.boxes, spec.voxelSizeMeters, { assetId: spec.id });
      },
    });
  }

  if (spec.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
    return new MonsterCulinaryIngredientAndDishBase({
      ...basePayload,
      ...spec.culinaryConfig,
    });
  }

  if (spec.baseClass === 'ArticulatedCreatureSculptBase') {
    const cc = spec.creatureConfig;
    const golem = new ArticulatedCreatureSculptBase({
      ...basePayload,
      rigCategory: cc.rigCategory,
      voxelSize: spec.voxelSizeMeters,
      combatStats: {
        ...cc.combatStats,
        abilities: { ...cc.combatStats.abilities },
        actions: [...cc.combatStats.actions],
      },
      buildRigFn(materials, voxelSize = spec.voxelSizeMeters) {
        return buildArticulatedGolemRig(spec, { materials, voxelSizeMeters: voxelSize });
      },
      animateRigFn(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
        return animateArticulatedGolemRig(rigGroup, animState, elapsed, dt);
      },
    });
    golem.sizeTier = cc.sizeTier;
    return golem;
  }

  if (spec.baseClass === 'HiredNpcStaffContractBase') {
    return new HiredNpcStaffContractBase({
      ...basePayload,
      ...spec.staffConfig,
    });
  }

  // IsekaiRelicAndGuildArtifactBase (garments & weapon_tool/instrument)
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

function createDeepforgeEntryDescriptor(spec) {
  const categoryCap = ASSET_BUDGETS[spec.category];
  const bounds = computeSteppedBounds(spec.boxes, spec.voxelSizeMeters, spec.id);

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: spec.category === 'garment' || spec.category === 'dish_tableware' ? 2 : 1,
    isTrigger: spec.category === 'garment' || spec.category === 'dish_tableware',
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: `deepforge_${spec.category}_aabb`,
    bounds: Object.freeze({
      min: Object.freeze({
        x: bounds.min.x,
        y: spec.allowSubmergedBelowZero ? 0 : bounds.min.y,
        z: bounds.min.z,
      }),
      max: Object.freeze({ ...bounds.max }),
    }),
  });

  const colliders = Object.freeze([collider]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: spec.category === 'building' || spec.category === 'creature' ? 128 : 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: categoryCap.maxPrimitives,
    declaredPrimitives: spec.boxes.length,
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
      return createDeepforgePolymorphicInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildLazyDeepforgeVisualHandle(entry, spec, ctx);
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
  if (spec.category === 'creature') {
    entry.creatureMeta = buildCreatureMeta(spec, bounds, colliders);
    entry.combatStats = Object.freeze({
      ...spec.creatureConfig.combatStats,
      abilities: Object.freeze({ ...spec.creatureConfig.combatStats.abilities }),
      actions: Object.freeze([...spec.creatureConfig.combatStats.actions]),
    });
  }

  return Object.freeze(entry);
}

const DEEPFORGE_ENTRIES = Object.freeze(
  DEEPFORGE_ASSET_SPECS.map(createDeepforgeEntryDescriptor).map(upgradeDeepforgeEntry)
);

const REGISTRY_DISPATCH_BY_BASE_CLASS = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  LabyrinthInhabitedStructureBase: 'registerLabyrinthInhabitedStructure',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  ArticulatedCreatureSculptBase: 'registerCreatureSculpt',
  HiredNpcStaffContractBase: 'registerHiredNpcStaffContract',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c4_culture_copperanvil_deepforge_railworks',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: DEEPFORGE_POLITY_IDS,
  baseClassesUsed: DEEPFORGE_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: DEEPFORGE_ENTRIES,
  async load(scope = null) {
    const instances = DEEPFORGE_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedRecord = Object.freeze({
      packId: 'pack_c4_culture_copperanvil_deepforge_railworks',
      entries: DEEPFORGE_ENTRIES,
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
    for (const entry of DEEPFORGE_ENTRIES) {
      const methodName = REGISTRY_DISPATCH_BY_BASE_CLASS[entry.baseClass];
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_ca_inst_resonant_basalt_lithophone: Object.freeze({ mod: _p3Mod0, vs: 0.007, span: Object.freeze([76, 22, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.238, y: 0.0, z: -0.147 }), max: Object.freeze({ x: 0.238, y: 0.119, z: 0.147 }) }) }),
  c4_ca_mon_steam_slag_furnace_golem: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.768, y: 0.0, z: -0.432 }), max: Object.freeze({ x: 0.768, y: 2.304, z: 0.432 }) }) }),
  c4_ca_wep_runic_forge_maul_hammer: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([62, 186, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.212, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.212, y: 1.44, z: 0.108 }) }) }),
  c4_ca_dish_coal_baked_mushroom_meat_pasty: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([62, 24, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.09 }), max: Object.freeze({ x: 0.144, y: 0.132, z: 0.09 }) }) }),
  c4_ca_dish_molten_cheese_stout_fondue_pot: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([58, 34, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.159, y: 0.198, z: 0.111 }) }) }),
  c4_ca_furn_double_horn_mithril_anvil_station: Object.freeze({ mod: _p45Mod2, vs: 0.016, span: Object.freeze([124, 88, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.896, y: 0.0, z: -0.448 }), max: Object.freeze({ x: 0.896, y: 1.072, z: 0.448 }) }) }),
  c4_ca_lab_minecart_turntable_switchhouse: Object.freeze({ mod: _p45Mod3, vs: 0.0625, span: Object.freeze([169, 189, 165]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2813, y: -1.0, z: -5.1563 }), max: Object.freeze({ x: 5.2813, y: 10.8125, z: 5.1563 }) }), kineticParts: _p45Mod3.kineticParts, furnishingMeta: _p45Mod3.furnishingMeta }),
  c4_ca_staff_master_assay_forgesmith: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([62, 56, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8594, y: 0, z: -0.5156 }), max: Object.freeze({ x: 0.8594, y: 1.625, z: 0.5156 }) }) }),
});
import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';
import * as _w9cMod0 from '../../wardrobe/wave9c_v2/c4_ca_garment_steelcap_foundry_sabaton_boots.js';
const _WAVE9C_V2_OVERRIDES = Object.freeze({
  c4_ca_garment_steelcap_foundry_sabaton_boots: _w9cMod0,
});
import { applyWave17bV2Pack } from '../../wardrobe/wave17b_v2/wire.js';
import * as _w17bMod0 from '../../wardrobe/wave17b_v2/c4_ca_garment_welder_amber_goggle_mask.js';
const _WAVE17B_V2_OVERRIDES = Object.freeze({
  c4_ca_garment_welder_amber_goggle_mask: _w17bMod0,
});
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyWave17bV2Pack(
  applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES),
  _WAVE17B_V2_OVERRIDES
));

export default pack;
