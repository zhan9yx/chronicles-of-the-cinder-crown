/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/index.js
 * Wave 8 Round C8 Agent 3 / Resculpt Wave R3-05 / V3 Mastercraft Wave 01 Carbon-05:
 * `pack_c8_interior_shops_and_guild_rooms` — 8 leasable/enterable specialty shop & guild
 * room shells (`building`) and 20 placeable interior shop/guild functional fixtures
 * (`furnishing`) under domain `premises`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  INTERIOR_SHOP_BUILDING_SPECS,
  INTERIOR_SHOP_FURNISHING_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_SHOP_BUILDING_MATERIAL_KEYS,
  SHARED_SHOP_FURNISHING_MATERIAL_KEYS,
} from './interiorShopsSpecs.js';
import {
  BUILDING_VOXEL_SIZE_M,
  FURNISHING_VOXEL_SIZE_M,
  buildFurnishingMeshSnapshot,
  buildInteriorFurnishingVisual,
  buildShopBuildingVisual,
  computeFurnishingLayout,
  computeShopBuildingLayout,
  inspectMeshReliefAndColorMetrics,
} from './interiorShopsVoxelBuilder.js';
import { upgradePart1Entry } from './mastercraftPart1.js';
import { upgradePart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_furn_brick_bread_oven.js';
import * as _p3Mod1 from './p3a_furn_bullion_assay_table.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({
        x: round4(minX),
        y: round4(minY),
        z: round4(minZ),
      }),
      max: Object.freeze({
        x: round4(maxX),
        y: round4(maxY),
        z: round4(maxZ),
      }),
    }),
  });
}

function buildShopBuildingColliders(spec, layout) {
  const { halfW, halfD, doorHalfVox, storyVox, partitionIz } = layout;
  const wallT = 0.5;
  const wallTopY = round4(spec.stories * storyVox * BUILDING_VOXEL_SIZE_M);
  const doorHalfM = doorHalfVox * BUILDING_VOXEL_SIZE_M;
  const partZ = partitionIz * BUILDING_VOXEL_SIZE_M;
  const storyHeightM = storyVox * BUILDING_VOXEL_SIZE_M;

  return Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_back`,
      spec.id,
      0,
      'exterior_wall_back',
      -halfW,
      0,
      -halfD,
      halfW,
      wallTopY,
      -halfD + wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_left`,
      spec.id,
      0,
      'exterior_wall_left',
      -halfW,
      0,
      -halfD + wallT,
      -halfW + wallT,
      wallTopY,
      halfD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_right`,
      spec.id,
      0,
      'exterior_wall_right',
      halfW - wallT,
      0,
      -halfD + wallT,
      halfW,
      wallTopY,
      halfD - wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_front_left`,
      spec.id,
      0,
      'exterior_wall_front_left',
      -halfW,
      0,
      halfD - wallT,
      -doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_right`,
      spec.id,
      0,
      'exterior_wall_front_right',
      doorHalfM,
      0,
      halfD - wallT,
      halfW,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      -doorHalfM,
      layout.doorClearHeightM,
      halfD - wallT,
      doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_left`,
      spec.id,
      0,
      'interior_partition_left',
      -halfW + wallT,
      0,
      partZ,
      -0.75,
      storyHeightM,
      partZ + 0.25
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_right`,
      spec.id,
      0,
      'interior_partition_right',
      0.75,
      0,
      partZ,
      halfW - wallT,
      storyHeightM,
      partZ + 0.25
    ),
  ]);
}

function buildShopBuildingFloors(spec, layout, indexSeed) {
  const ownerNum = 9820 + indexSeed;
  const storyHeightM = layout.storyVox * BUILDING_VOXEL_SIZE_M;
  const spans = [];

  for (let f = 0; f < spec.stories; f += 1) {
    const topY = round4(f * storyHeightM);
    const bottomY = f === 0 ? layout.bounds.min.y : round4(topY - 0.25);
    spans.push(
      Object.freeze({
        id: ownerNum * 10 + f + 1,
        domainId: 0,
        floorId: f,
        ownerId: ownerNum,
        bottomY,
        topY,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      })
    );
  }
  return Object.freeze(spans);
}

function buildShopBuildingPortalsAndRooms(spec, layout) {
  const { halfW, halfD, doorClearWidthM, doorClearHeightM, storyVox, partitionIz } = layout;
  const storyHeightM = storyVox * BUILDING_VOXEL_SIZE_M;
  const partZ = partitionIz * BUILDING_VOXEL_SIZE_M;
  const mainPortalId = `${spec.id}_portal_main_entrance`;
  const innerPortalId = `${spec.id}_portal_partition`;

  const portals = [
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: doorClearHeightM * 0.5, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: innerPortalId,
      fromRoom: 1,
      toRoom: 2,
      center: Object.freeze({ x: 0, y: 1.125, z: partZ + 0.125 }),
      normal: Object.freeze({ x: 0, y: 0, z: -1 }),
      width: 1.5,
      height: 2.25,
      thresholdY: 0,
      doorState: 'open',
    }),
  ];

  const rooms = [
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: 0,
          y: storyHeightM * 0.5,
          z: round4((halfD + partZ) * 0.5),
        }),
        halfExtents: Object.freeze({
          x: round4(halfW - 0.5),
          y: round4(storyHeightM * 0.5),
          z: Math.max(0.75, round4((halfD - partZ) * 0.5 - 0.25)),
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([2, 3, 4, 5]),
      adjacentPortals: Object.freeze([mainPortalId, innerPortalId]),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: 0,
          y: storyHeightM * 0.5,
          z: round4((-halfD + partZ) * 0.5),
        }),
        halfExtents: Object.freeze({
          x: round4(halfW - 0.5),
          y: round4(storyHeightM * 0.5),
          z: Math.max(0.75, round4((partZ + halfD) * 0.5 - 0.25)),
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3]),
      adjacentPortals: Object.freeze([innerPortalId]),
    }),
  ];

  return {
    portals: Object.freeze(portals),
    rooms: Object.freeze(rooms),
  };
}

function buildShopBuildingSockets(spec, layout) {
  const sb = layout.signboardLocalOffset;
  const { halfD } = layout;

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_premises_main_entrance`,
      socketRole: 'premises_main_entrance',
      entityId: spec.id,
      floorId: 0,
      actionId: 'cross_shop_threshold',
      approachLocal: makeSocketTransform('door_approach', { x: 0, y: 0, z: halfD + 1.1 }, Math.PI),
      contactLocal: makeSocketTransform('door_contact', { x: 0, y: 0, z: halfD }, Math.PI),
      exitLocal: makeSocketTransform('door_exit', { x: 0, y: 0, z: halfD - 0.9 }, Math.PI),
      actorAnchor: 'feet',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_premises_primary_workstation`,
      socketRole: 'premises_primary_workstation',
      entityId: spec.id,
      floorId: 0,
      actionId: 'tend_specialty_shop_counter',
      approachLocal: makeSocketTransform('counter_approach', { x: -1.5, y: 0, z: 0.75 }, Math.PI),
      contactLocal: makeSocketTransform('counter_contact', { x: -1.5, y: 0.25, z: 0 }, 0),
      exitLocal: makeSocketTransform('counter_exit', { x: -0.6, y: 0, z: 0.75 }, 0),
      actorAnchor: 'feet',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_premises_lease_plaque`,
      socketRole: 'premises_lease_plaque',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_shop_lease_plaque',
      approachLocal: makeSocketTransform('plaque_approach', { x: sb.x, y: 0, z: sb.z + 0.8 }, Math.PI),
      contactLocal: makeSocketTransform('plaque_contact', { x: sb.x, y: sb.y, z: sb.z }, 0),
      exitLocal: makeSocketTransform('plaque_exit', { x: sb.x, y: 0, z: sb.z + 1.0 }, 0),
      actorAnchor: 'feet',
      approachRadius: 1.1,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function createShopBuildingEntry(spec, indexSeed) {
  const layout = computeShopBuildingLayout(spec);
  const colliders = buildShopBuildingColliders(spec, layout);
  const floors = buildShopBuildingFloors(spec, layout, indexSeed);
  const { portals, rooms } = buildShopBuildingPortalsAndRooms(spec, layout);
  const interactionSockets = buildShopBuildingSockets(spec, layout);
  const cap = ASSET_BUDGETS.building;
  const storyHeightM = layout.storyVox * BUILDING_VOXEL_SIZE_M;

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_SHOP_BUILDING_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_SHOP_BUILDING_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([
      SHARED_SHOP_BUILDING_MATERIAL_KEYS[2],
      SHARED_SHOP_BUILDING_MATERIAL_KEYS[3],
      SHARED_SHOP_BUILDING_MATERIAL_KEYS[4],
    ]),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: 18000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_SHOP_BUILDING_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: BUILDING_VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.premisesCategory,
    polityId: spec.polityId,
    stories: spec.stories,
    roofStyle: spec.roofStyle,
    shopMotif: spec.shopMotif,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: layout.doorClearWidthM,
    doorClearHeightM: layout.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey: `pack.c8.premises.${spec.id}.name`,
    i18nLoreKey: `pack.c8.premises.${spec.id}.lore`,
    category: 'building',
    domain: 'premises',
    baseClass: 'LeasablePremisesArchetypeBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,

    createInstance() {
      const gridW = Math.max(10, Math.round(layout.widthM / 0.75));
      const gridD = Math.max(9, Math.round(layout.depthM / 0.75));
      return new LeasablePremisesArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        premisesCategory: spec.premisesCategory,
        isCommercialAllowed: true,
        isResidentialAllowed: true,
        weeklyRentGp: spec.weeklyRentGp,
        securityDepositGp: spec.weeklyRentGp * 2,
        minLeaseWeeks: 1,
        weeklyUpkeepGp: Math.max(4, Math.round(spec.weeklyRentGp * 0.12)),
        landlordNpcId: spec.landlordNpcId,
        strictRentBounds: true,
        interiorGridSpec: {
          gridW,
          gridD,
          ceilingH: Math.max(3.25, storyHeightM),
          cellSizeM: 0.75,
          entranceCell: { x: Math.floor(gridW * 0.5), z: gridD - 1 },
        },
        signboardAnchorSpec: {
          localOffset: layout.signboardLocalOffset,
          yawRad: 0,
          vacantPlaqueTextZh: `${spec.name}招租周租${spec.weeklyRentGp}金`,
          defaultShopPlaqueZh: `${spec.name}金字招牌`,
        },
        workstationAndTrafficSpec: {
          maxWorkstationSlots: 6,
          maxStaffHeadcount: 4,
          baseDailyCustomerFootfall: 22,
          maxConcurrentPatrons: 12,
          avgSpendPerCustomerGp: 2.8,
        },
      });
    },

    buildVisual(ctx = {}) {
      return buildShopBuildingVisual(spec, ctx);
    },
  });
}

function createShopFurnishingEntry(spec) {
  const layout = computeFurnishingLayout(spec);
  const cap = ASSET_BUDGETS.furnishing;

  const colliders = Object.freeze([
    makeAabbCollider(
      `col_${spec.id}_body`,
      spec.id,
      0,
      spec.functionalSlotType,
      layout.bounds.min.x,
      layout.bounds.min.y,
      layout.bounds.min.z,
      layout.bounds.max.x,
      layout.bounds.max.y,
      layout.bounds.max.z
    ),
  ]);

  const frontZ = round4(layout.bounds.max.z + 0.42);
  const rearZ = round4(layout.bounds.min.z - 0.42);

  const socketsList = [
    Object.freeze({
      id: `sock_${spec.id}_front`,
      socketRole: `${spec.functionalSlotType}_front`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_front_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.3) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_front_contact`,
        { x: 0, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_front_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.4) },
        Math.PI
      ),
      actorAnchor: 'feet',
      approachRadius: 0.65,
      facingTolerance: 0.35,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  if (spec.functionalSlotType === 'counter' || spec.functionalSlotType === 'dining_table') {
    socketsList.push(
      Object.freeze({
        id: `sock_${spec.id}_clerk_rear`,
        socketRole: `${spec.functionalSlotType}_clerk`,
        entityId: spec.id,
        floorId: 0,
        actionId: `${spec.actionId}_clerk`,
        approachLocal: makeSocketTransform(
          `sock_${spec.id}_rear_approach`,
          { x: 0, y: 0, z: round4(rearZ - 0.28) },
          0
        ),
        contactLocal: makeSocketTransform(
          `sock_${spec.id}_rear_contact`,
          { x: 0, y: 0, z: rearZ },
          0
        ),
        exitLocal: makeSocketTransform(
          `sock_${spec.id}_rear_exit`,
          { x: 0, y: 0, z: round4(rearZ - 0.38) },
          0
        ),
        actorAnchor: 'feet',
        approachRadius: 0.65,
        facingTolerance: 0.35,
        alignDuration: 0.22,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  const interactionSockets = Object.freeze(socketsList);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_SHOP_FURNISHING_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_SHOP_FURNISHING_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([SHARED_SHOP_FURNISHING_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: 4700,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...SHARED_SHOP_FURNISHING_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: FURNISHING_VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const voxelPalette = Object.freeze({
    primaryHex: spec.palette.woodMain,
    secondaryHex: spec.palette.woodDark,
    accentHex: spec.palette.brass,
    emissiveHex: spec.palette.glass,
  });

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets,
    contributionSpec: spec.contributionSpec,
    iconRecipe,
    zeroFloatingVoxelsVerified: true,
  });

  const buildVoxelMeshFn = (_materials = null, _voxelSize = FURNISHING_VOXEL_SIZE_M, variantSeed = 0) =>
    buildFurnishingMeshSnapshot(spec, { variantSeed });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey: `pack.c8.premises.${spec.id}.name`,
    i18nLoreKey: `pack.c8.premises.${spec.id}.lore`,
    category: 'furnishing',
    domain: 'premises',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    furnishingMeta,

    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: FURNISHING_VOXEL_SIZE_M,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec: spec.contributionSpec,
        voxelPalette,
        buildVoxelMeshFn,
      });
    },

    buildVisual(ctx = {}) {
      return buildInteriorFurnishingVisual(spec, ctx);
    },
  });
}

export const INTERIOR_SHOP_BUILDING_ENTRIES = Object.freeze(
  INTERIOR_SHOP_BUILDING_SPECS.map((spec, idx) =>
    upgradePart1Entry(createShopBuildingEntry(spec, idx + 1))
  )
);

export const INTERIOR_SHOP_FURNISHING_ENTRIES = Object.freeze(
  INTERIOR_SHOP_FURNISHING_SPECS.map((spec) =>
    upgradePart2Entry(upgradePart1Entry(createShopFurnishingEntry(spec)))
  )
);

export const INTERIOR_SHOPS_AND_GUILD_ROOMS_ENTRIES = Object.freeze([
  ...INTERIOR_SHOP_BUILDING_ENTRIES,
  ...INTERIOR_SHOP_FURNISHING_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c8_interior_shops_and_guild_rooms',
  packVersion: '1.0.0',
  domain: 'premises',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'LeasablePremisesArchetypeBase',
    'PlaceableInteriorFurnishingBase',
  ]),
  lazyLoadable: true,
  entries: INTERIOR_SHOPS_AND_GUILD_ROOMS_ENTRIES,

  async load(scope) {
    const instances = INTERIOR_SHOPS_AND_GUILD_ROOMS_ENTRIES.map((entry) =>
      entry.createInstance()
    );
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c8_interior_shops_and_guild_rooms',
      entries: INTERIOR_SHOPS_AND_GUILD_ROOMS_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
        if (scope && !scope.disposed && typeof scope.dispose === 'function') {
          scope.dispose();
        }
      },
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError(
        '[pack_c8_interior_shops_and_guild_rooms] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of INTERIOR_SHOPS_AND_GUILD_ROOMS_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
        registry.registerPlaceableInteriorFurnishing(inst);
      } else {
        registry.registerLeasablePremisesArchetype(inst);
      }
      count += 1;
    }
    return count;
  },
});

export {
  INTERIOR_SHOP_BUILDING_SPECS,
  INTERIOR_SHOP_FURNISHING_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_SHOP_BUILDING_MATERIAL_KEYS,
  SHARED_SHOP_FURNISHING_MATERIAL_KEYS,
  inspectMeshReliefAndColorMetrics,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c8_shop_furn_brick_bread_oven: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([124, 136, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.16, y: 0.0, z: -0.84 }), max: Object.freeze({ x: 1.16, y: 2.64, z: 0.84 }) }) }),
  c8_shop_furn_bullion_assay_table: Object.freeze({ mod: _p3Mod1, vs: 0.016, span: Object.freeze([112, 84, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.824, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.824, y: 1.296, z: 0.36 }) }), kineticParts: [], furnishingMeta: {"surfaceTopY": 0.8, "storageProfile": {"slots": 12, "kind": "assay_vault_table"}, "articulations": [{"node": "assay_balance_beam", "kind": "balance_tilt", "axis": [0, 0, 1], "pivot": [0, 1.152, -0.096], "minRad": -0.18, "maxRad": 0.18}, {"node": "weight_drawer_left", "kind": "slide_drawer", "axis": [0, 0, 1], "pivot": [-0.352, 0.624, 0.272], "minM": 0, "maxM": 0.34}, {"node": "vault_cabinet_door", "kind": "hinge_door", "axis": [0, 1, 0], "pivot": [-0.64, 0.304, 0.272], "minRad": 0, "maxRad": 1.75}], "interactionSockets": [{"id": "sock_assay_front", "actionId": "assay_bullion_purity", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.92}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.6}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.06}}, "yawRad": 3.141592653589793}, {"id": "sock_balance_pan", "actionId": "weigh_bullion_on_balance", "part": "assay_balance_beam", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.88}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.56}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.02}}, "yawRad": 3.141592653589793}, {"id": "sock_weight_drawer", "actionId": "open_assay_weight_drawer", "part": "weight_drawer_left", "approachLocal": {"position": {"x": -0.34, "y": 0, "z": 0.94}}, "contactLocal": {"position": {"x": -0.34, "y": 0, "z": 0.64}}, "exitLocal": {"position": {"x": -0.34, "y": 0, "z": 1.08}}, "yawRad": 3.141592653589793}, {"id": "sock_vault_cabinet", "actionId": "unlock_bullion_vault_cabinet", "part": "vault_cabinet_door", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.96}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.66}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.1}}, "yawRad": 3.141592653589793}]} }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
