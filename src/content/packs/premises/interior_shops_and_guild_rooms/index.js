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
import * as _p3s2Mod0 from './p3b_c8_shop_brocade_tailor_atelier.js';
import * as _p3s2Mod1 from './p3b_c8_shop_chord_lute_atelier.js';
import * as _p3s2Mod2 from './p3b_c8_shop_heavy_armor_fitting_hall.js';
import * as _p3s2Mod3 from './p3b_c8_shop_hundred_herb_apothecary.js';
import * as _p3s2Mod4 from './p3b_c8_shop_hunter_taxidermy_lodge.js';
import * as _p3s2Mod5 from './p3b_c8_shop_irongrate_exchange_house.js';
import * as _p3s2Mod6 from './p3b_c8_shop_tiered_archive_bookhall.js';
import * as _p45Mod0 from './p5f_armor_fitting_stand.js';
import * as _p45Mod1 from './p5f_blade_test_dummy.js';
import * as _p45Mod2 from './p5f_bounty_payout_wicket.js';
import * as _p45Mod3 from './p5f_bullion_grate_counter.js';
import * as _p45Mod4 from './p5f_dough_proof_cabinet.js';
import * as _p45Mod5 from './p5f_guild_dossier_cabinet.js';
import * as _p45Mod6 from './p5f_lute_chord_rack.js';
import * as _p45Mod7 from './p5f_mortar_dosing_desk.js';
import * as _p45Mod8 from './p5f_movable_type_press.js';
import * as _p45Mod9 from './p5f_pawnbroker_high_desk.js';
import * as _p45Mod10 from './p5f_pelt_stretcher_frame.js';
import * as _p45Mod11 from './p5f_pitch_resonance_desk.js';
import * as _p45Mod12 from './p5f_specimen_glass_case.js';
import * as _p45Mod13 from './p5f_stepped_book_wall.js';
import * as _p45Mod14 from './p5f_tactical_sand_table.js';
import * as _p45Mod15 from './p5f_tailor_cutting_table.js';
import * as _p45Mod16 from './p4s2_redbrick_hearth_bakery.js';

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
  c8_shop_brocade_tailor_atelier: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([120, 104, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -4.9, y: 0.0, z: -4.05 }), max: Object.freeze({ x: 4.9, y: 10.3, z: 4.05 }) }), kineticParts: [{"node": "tailor_scissors_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [3.8, 3.1, 3.7], "amplitude": 0.24, "speed": 0.65}, {"node": "tailor_dormer_weathervane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 9.2, -0.2], "amplitude": 3.1416, "speed": 0.36}], furnishingMeta: {"entryId": "c8_shop_brocade_tailor_atelier", "stories": 2, "floors": 2, "craftingStationType": "tailoring", "interactionSockets": [{"id": "sock_salon_entrance", "role": "tailor_shop_main_entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.2}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.8}, "facingRad": 3.141592653589793}}, {"id": "sock_tailoring_station", "role": "tailoring_cutting_workbench", "craftingStationType": "tailoring", "approachLocal": {"position": {"x": 0.8, "y": 0, "z": 0.6}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0.8, "y": 0, "z": -0.2}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0.8, "y": 0, "z": 1}, "facingRad": 3.141592653589793}}, {"id": "sock_scissors_sign", "role": "tailor_signboard_control", "part": "tailor_scissors_sign", "approachLocal": {"position": {"x": 3.8, "y": 0, "z": 4.5}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 3.8, "y": 0, "z": 3.9}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 3.8, "y": 0, "z": 4.9}, "facingRad": 3.141592653589793}}, {"id": "sock_dormer_vane", "role": "atelier_weathervane_control", "part": "tailor_dormer_weathervane", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.2}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.5}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}}]} }),
  c8_shop_chord_lute_atelier: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([140, 130, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.56, y: 0.0, z: -3.48 }), max: Object.freeze({ x: 4.56, y: 10.0, z: 3.48 }) }), kineticParts: [{"id": "lute_atelier_door_leaf", "node": "lute_atelier_door_leaf", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.48, 0.16, 2.08], "minAngleRad": 0, "maxAngleRad": 1.48, "speedRadPerSec": 1.55}, {"id": "lute_shop_signboard", "node": "lute_shop_signboard", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [-1.12, 3.36, 2.88], "amplitudeRad": 0.14, "speedRadPerSec": 1.45}, {"id": "lute_drying_rack_frame", "node": "lute_drying_rack_frame", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [-1.44, 6.08, -0.32], "amplitudeRad": 0.08, "speedRadPerSec": 1.1}, {"id": "lute_strings_chest", "node": "lute_strings_chest", "kind": "hinged_lid", "axis": [1, 0, 0], "pivot": [-2.48, 4, -2.4], "minAngleRad": 0, "maxAngleRad": 1.22, "speedRadPerSec": 1.45}], furnishingMeta: {"category": "shop_chord_lute_atelier", "stories": 2, "floors": 2, "storageProfile": {"kind": "luthier_tonewood_and_string_chest", "slots": 16}, "interactionSockets": [{"id": "sock_atelier_door", "kind": "portal", "position": {"x": 0.32, "y": 0.16, "z": 2.4}, "approachLocal": {"position": {"x": 0.32, "y": 0.16, "z": 3.2}}, "contactLocal": {"position": {"x": 0.32, "y": 0.16, "z": 2.4}}, "exitLocal": {"position": {"x": 0.32, "y": 0.16, "z": 1.76}}, "facingDeg": 180}, {"id": "sock_tuning_counter", "kind": "counter", "position": {"x": -1.44, "y": 0.16, "z": 0.8}, "approachLocal": {"position": {"x": -0.8, "y": 0.16, "z": 0.8}}, "contactLocal": {"position": {"x": -1.12, "y": 0.16, "z": 0.8}}, "exitLocal": {"position": {"x": -0.64, "y": 0.16, "z": 0.8}}, "facingDeg": 270}, {"id": "sock_luthier_bench", "kind": "station", "position": {"x": -2.08, "y": 3.28, "z": 0.64}, "approachLocal": {"position": {"x": -1.28, "y": 3.28, "z": 0.64}}, "contactLocal": {"position": {"x": -1.68, "y": 3.28, "z": 0.64}}, "exitLocal": {"position": {"x": -1.12, "y": 3.28, "z": 0.64}}, "facingDeg": 270}, {"id": "sock_strings_chest", "kind": "storage", "position": {"x": -2.48, "y": 3.28, "z": -2}, "approachLocal": {"position": {"x": -2.48, "y": 3.28, "z": -1.28}}, "contactLocal": {"position": {"x": -2.48, "y": 3.28, "z": -1.6}}, "exitLocal": {"position": {"x": -2.48, "y": 3.28, "z": -1.12}}, "facingDeg": 180}, {"id": "sock_audition_dais", "kind": "seat", "position": {"x": 1.12, "y": 0.16, "z": -0.16}, "approachLocal": {"position": {"x": 0.48, "y": 0.16, "z": -0.16}}, "contactLocal": {"position": {"x": 0.96, "y": 0.16, "z": -0.16}}, "exitLocal": {"position": {"x": 0.32, "y": 0.16, "z": -0.16}}, "facingDeg": 90}]} }),
  c8_shop_heavy_armor_fitting_hall: Object.freeze({ mod: _p3s2Mod2, vs: 0.0625, span: Object.freeze([216, 188, 168]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6563, y: -1, z: -4.0313 }), max: Object.freeze({ x: 5.6563, y: 10.3125, z: 4.0313 }) }), kineticParts: [{"node": "armory_helm_shield_sign", "mode": "oscillate", "axis": [0, 0, 1], "pivot": [1.84, 2.88, 3.04], "amplitude": 0.14, "speed": 1.45}], furnishingMeta: {"storageProfile": {"kind": "chest", "slots": 16}, "interactionSockets": [{"id": "armory_south_main_portal_socket", "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.2}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.56}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 1.92}}}, {"id": "armory_north_workshop_door_socket", "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": -4}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": -3.52}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": -2.88}}}, {"id": "armory_helm_shield_sign_socket", "part": "armory_helm_shield_sign", "approachLocal": {"position": {"x": 1.84, "y": 0.16, "z": 3.52}}, "contactLocal": {"position": {"x": 1.84, "y": 2.4, "z": 3.04}}, "exitLocal": {"position": {"x": 1.84, "y": 0.16, "z": 3.68}}}, {"id": "armory_repair_anvil_station_socket", "approachLocal": {"position": {"x": -2.72, "y": 0.16, "z": -0.48}}, "contactLocal": {"position": {"x": -3.2, "y": 0.16, "z": -0.48}}, "exitLocal": {"position": {"x": -2.56, "y": 0.16, "z": -0.48}}}, {"id": "armory_plate_vault_socket", "approachLocal": {"position": {"x": -2.24, "y": 3.36, "z": 1.12}}, "contactLocal": {"position": {"x": -2.72, "y": 3.36, "z": 1.12}}, "exitLocal": {"position": {"x": -2.08, "y": 3.36, "z": 1.12}}}, {"id": "armory_quenching_trough_water_socket", "approachLocal": {"position": {"x": -2.72, "y": 0.16, "z": 0.72}}, "contactLocal": {"position": {"x": -3.12, "y": 0.48, "z": 0.72}}, "exitLocal": {"position": {"x": -2.56, "y": 0.16, "z": 0.72}}}, {"id": "armory_portico_lanterns_socket", "approachLocal": {"position": {"x": -1.28, "y": 0.16, "z": 3.04}}, "contactLocal": {"position": {"x": -1.28, "y": 2.08, "z": 2.72}}, "exitLocal": {"position": {"x": -1.28, "y": 0.16, "z": 3.2}}}]} }),
  c8_shop_hundred_herb_apothecary: Object.freeze({ mod: _p3s2Mod3, vs: 0.0625, span: Object.freeze([172, 174, 157]), bounds: Object.freeze({ min: Object.freeze({ x: -5.375, y: -1, z: -4.9063 }), max: Object.freeze({ x: 5.375, y: 9.875, z: 4.9063 }) }), kineticParts: [], furnishingMeta: {"style": "hundred_herb_apothecary_shop", "storageProfile": {"kind": "apothecary_herb_cabinet", "slots": 36}, "interactionSockets": [{"id": "door_south_apothecary_shop", "kind": "door", "label": "百草药铺正门", "approachLocal": {"position": {"x": 0, "y": 0.2, "z": 3.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0.2, "z": 3.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0.2, "z": 2.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "door_north_decoction_yard", "kind": "door", "label": "后坊炮制侧门", "approachLocal": {"position": {"x": 3, "y": 0.2, "z": -4.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 3, "y": 0.2, "z": -3.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 3, "y": 0.2, "z": -3.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "storage_hundred_herb_drawers", "kind": "storage", "label": "百草樟木药斗墙", "approachLocal": {"position": {"x": 3.2, "y": 0.2, "z": 0.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.8, "y": 1.3, "z": 0.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 2.8, "y": 0.2, "z": 0.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "storage_loft_drying_racks", "kind": "storage", "label": "二层干草药罐架", "approachLocal": {"position": {"x": 2.2, "y": 3.6, "z": 0.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 3.2, "y": 4.4, "z": 0.6}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 1.8, "y": 3.6, "z": 0.6}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "station_alembic_decoction", "kind": "station", "label": "炼药蒸馏炉与研钵台", "approachLocal": {"position": {"x": -3, "y": 0.2, "z": 0}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.8, "y": 1, "z": 0}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -2.6, "y": 0.2, "z": 0}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "text_herb_formulary_ledger", "kind": "text", "label": "抓药方剂典册柜台", "approachLocal": {"position": {"x": 0.8, "y": 0.2, "z": 0.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": 1.6, "y": 1, "z": 0.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": 0.4, "y": 0.2, "z": 0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}}, {"id": "light_showcase_apothecary_lamps", "kind": "light", "label": "药铺橱窗暖灯与门廊吊灯", "approachLocal": {"position": {"x": -1.6, "y": 0.2, "z": 3.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.6, "y": 1.9, "z": 3.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.6, "y": 0.2, "z": 4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}], "props": ["hundred_drawer_camphorwood_cabinet", "dispensing_counter_and_mortar", "west_decoction_alembic_furnace", "herb_rinsing_stone_basin", "botanical_display_showcase_windows", "cantilevered_mortar_signboard", "hanging_dried_herb_bundles", "maceration_elixir_tables"]} }),
  c8_shop_hunter_taxidermy_lodge: Object.freeze({ mod: _p3s2Mod4, vs: 0.1, span: Object.freeze([144, 112, 114]), bounds: Object.freeze({ min: Object.freeze({ x: -6.05, y: 0.0, z: -4.65 }), max: Object.freeze({ x: 6.05, y: 10.7, z: 4.65 }) }), kineticParts: [{"node": "lodge_bow_arrow_signboard", "mode": "swing", "axis": [0, 0, 1], "speed": 1.1, "amplitude": 0.16, "pivot": [-1.8, 2.9, 4.1]}, {"node": "lodge_porch_iron_lantern", "mode": "swing", "axis": [1, 0, 0], "speed": 1.35, "amplitude": 0.14, "pivot": [1.8, 2.9, 4.1]}], furnishingMeta: {"storageProfile": {"kind": "hunter_pelt_trophy_vault", "slots": 28}, "interactionSockets": [{"id": "sock_lodge_south_door", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.3}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.1}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.7}}}, {"id": "sock_trophy_commission_desk", "approachLocal": {"position": {"x": 1.4, "y": 0, "z": 1.5}}, "contactLocal": {"position": {"x": 2.2, "y": 0, "z": 1.5}}, "exitLocal": {"position": {"x": 1, "y": 0, "z": 1.5}}}, {"id": "sock_taxidermy_bench", "approachLocal": {"position": {"x": 0, "y": 0, "z": 0.1}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": -0.7}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 0.5}}}, {"id": "sock_pelt_trophy_vault", "approachLocal": {"position": {"x": 1.8, "y": 3.4, "z": -1.7}}, "contactLocal": {"position": {"x": 2.6, "y": 3.4, "z": -2.3}}, "exitLocal": {"position": {"x": 1.4, "y": 3.4, "z": -1.3}}}, {"id": "sock_bow_arrow_signboard", "approachLocal": {"position": {"x": -1.8, "y": 0, "z": 4.5}}, "contactLocal": {"position": {"x": -1.8, "y": 2.5, "z": 4.1}}, "exitLocal": {"position": {"x": -1.8, "y": 0, "z": 4.9}}, "part": "lodge_bow_arrow_signboard"}, {"id": "sock_porch_iron_lantern", "approachLocal": {"position": {"x": 1.8, "y": 0, "z": 4.5}}, "contactLocal": {"position": {"x": 1.8, "y": 2.5, "z": 4.1}}, "exitLocal": {"position": {"x": 1.8, "y": 0, "z": 4.9}}, "part": "lodge_porch_iron_lantern"}]} }),
  c8_shop_irongrate_exchange_house: Object.freeze({ mod: _p3s2Mod5, vs: 0.0625, span: Object.freeze([171, 187, 129]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3438, y: -1, z: -4.0313 }), max: Object.freeze({ x: 5.3438, y: 10.6875, z: 4.0313 }) }), kineticParts: [{"id": "exchange_main_door_leaf", "node": "exchange_main_door_leaf", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.72, 0.16, 2], "minAngleRad": 0, "maxAngleRad": 1.48, "speedRadPerSec": 1.4}, {"id": "exchange_vault_door_leaf", "node": "exchange_vault_door_leaf", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-2.4, 0.16, -0.72], "minAngleRad": 0, "maxAngleRad": 1.35, "speedRadPerSec": 1.05}, {"id": "exchange_scales_beam", "node": "exchange_scales_beam", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [-2.24, 1.68, 0.4], "amplitudeRad": 0.12, "speedRadPerSec": 1.35}, {"id": "exchange_bullion_chest_lid", "node": "exchange_bullion_chest_lid", "kind": "hinged_lid", "axis": [1, 0, 0], "pivot": [-3.04, 0.8, -2.32], "minAngleRad": 0, "maxAngleRad": 1.2, "speedRadPerSec": 1.3}], furnishingMeta: {"category": "shop_irongrate_exchange_house", "stories": 2, "floors": 2, "storageProfile": {"kind": "irongrate_bullion_vault_strongbox", "slots": 20}, "interactionSockets": [{"id": "sock_exchange_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 2.32}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 3.44}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 2.32}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.68}}, "facingDeg": 180}, {"id": "sock_teller_counter", "kind": "counter", "position": {"x": -2.24, "y": 0.16, "z": 0.56}, "approachLocal": {"position": {"x": -2.24, "y": 0.16, "z": 1.2}}, "contactLocal": {"position": {"x": -2.24, "y": 0.16, "z": 0.72}}, "exitLocal": {"position": {"x": -2.24, "y": 0.16, "z": 1.36}}, "facingDeg": 180}, {"id": "sock_vault_assay_station", "kind": "station", "position": {"x": -2.16, "y": 3.28, "z": -0.32}, "approachLocal": {"position": {"x": -2.16, "y": 3.28, "z": 0.48}}, "contactLocal": {"position": {"x": -2.16, "y": 3.28, "z": 0.08}}, "exitLocal": {"position": {"x": -2.16, "y": 3.28, "z": 0.64}}, "facingDeg": 180}, {"id": "sock_bullion_strongbox", "kind": "storage", "position": {"x": -3.04, "y": 0.16, "z": -2.16}, "approachLocal": {"position": {"x": -2.4, "y": 0.16, "z": -1.84}}, "contactLocal": {"position": {"x": -2.88, "y": 0.16, "z": -2}}, "exitLocal": {"position": {"x": -2.24, "y": 0.16, "z": -1.68}}, "facingDeg": 270}, {"id": "sock_syndic_seat", "kind": "seat", "position": {"x": -2.16, "y": 3.28, "z": -1.2}, "approachLocal": {"position": {"x": -2.16, "y": 3.28, "z": -1.76}}, "contactLocal": {"position": {"x": -2.16, "y": 3.28, "z": -1.2}}, "exitLocal": {"position": {"x": -2.16, "y": 3.28, "z": -1.92}}, "facingDeg": 0}]} }),
  c8_shop_tiered_archive_bookhall: Object.freeze({ mod: _p3s2Mod6, vs: 0.08, span: Object.freeze([152, 148, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -4.84, y: 0.0, z: -3.84 }), max: Object.freeze({ x: 4.84, y: 10.72, z: 3.84 }) }), kineticParts: [{"node": "bookhall_quill_signboard", "mode": "hinge", "axis": [0, 0, 1], "pivot": [1.84, 2.88, 3.2], "amplitude": 0.15, "speed": 1.4}], furnishingMeta: {"storageProfile": {"kind": "chest", "slots": 16}, "interactionSockets": [{"id": "bookhall_south_portico_door_socket", "approachLocal": {"position": {"x": 0.08, "y": 0.16, "z": 3.36}}, "contactLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.72}}, "exitLocal": {"position": {"x": 0.08, "y": 0.16, "z": 2.08}}}, {"id": "bookhall_east_side_door_socket", "approachLocal": {"position": {"x": 4.8, "y": 0.16, "z": 1.44}}, "contactLocal": {"position": {"x": 4.32, "y": 0.16, "z": 1.44}}, "exitLocal": {"position": {"x": 3.68, "y": 0.16, "z": 1.44}}}, {"id": "bookhall_quill_signboard_socket", "part": "bookhall_quill_signboard", "approachLocal": {"position": {"x": 1.84, "y": 0.16, "z": 3.68}}, "contactLocal": {"position": {"x": 1.84, "y": 2.4, "z": 3.2}}, "exitLocal": {"position": {"x": 1.84, "y": 0.16, "z": 3.84}}}, {"id": "bookhall_lending_counter_socket", "approachLocal": {"position": {"x": 0.96, "y": 0.16, "z": 1.76}}, "contactLocal": {"position": {"x": 1.44, "y": 0.16, "z": 1.76}}, "exitLocal": {"position": {"x": 0.8, "y": 0.16, "z": 1.76}}}, {"id": "bookhall_rare_codex_lectern_socket", "approachLocal": {"position": {"x": -2.24, "y": 3.36, "z": -0.48}}, "contactLocal": {"position": {"x": -2.72, "y": 3.36, "z": -0.48}}, "exitLocal": {"position": {"x": -2.08, "y": 3.36, "z": -0.48}}}, {"id": "bookhall_scroll_archive_vault_socket", "approachLocal": {"position": {"x": -2.08, "y": 3.36, "z": 1.44}}, "contactLocal": {"position": {"x": -2.56, "y": 3.36, "z": 1.44}}, "exitLocal": {"position": {"x": -1.92, "y": 3.36, "z": 1.44}}}, {"id": "bookhall_reading_lamps_socket", "approachLocal": {"position": {"x": -0.32, "y": 0.16, "z": 0.48}}, "contactLocal": {"position": {"x": -0.32, "y": 1.28, "z": -0.4}}, "exitLocal": {"position": {"x": -0.32, "y": 0.16, "z": 0.64}}}]} }),
  c8_shop_furn_armor_fitting_stand: Object.freeze({ mod: _p45Mod0, vs: 0.015, span: Object.freeze([84, 132, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.54, y: 0.0, z: -0.3825 }), max: Object.freeze({ x: 0.54, y: 1.905, z: 0.3825 }) }) }),
  c8_shop_furn_blade_test_dummy: Object.freeze({ mod: _p45Mod1, vs: 0.016, span: Object.freeze([104, 124, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.704, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 0.704, y: 1.872, z: 0.48 }) }) }),
  c8_shop_furn_bounty_payout_wicket: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([98, 100, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.94, y: 0.0, z: -0.42 }), max: Object.freeze({ x: 0.94, y: 2.0, z: 0.42 }) }) }),
  c8_shop_furn_bullion_grate_counter: Object.freeze({ mod: _p45Mod3, vs: 0.018, span: Object.freeze([123, 116, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -1.035, y: 0.0, z: -0.423 }), max: Object.freeze({ x: 1.035, y: 2.07, z: 0.423 }) }) }),
  c8_shop_furn_dough_proof_cabinet: Object.freeze({ mod: _p45Mod4, vs: 0.02, span: Object.freeze([84, 104, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 0.72, y: 2.02, z: 0.4 }) }) }),
  c8_shop_furn_guild_dossier_cabinet: Object.freeze({ mod: _p45Mod5, vs: 0.02, span: Object.freeze([88, 122, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.76, y: 2.42, z: 0.36 }) }) }),
  c8_shop_furn_lute_chord_rack: Object.freeze({ mod: _p45Mod6, vs: 0.016, span: Object.freeze([104, 128, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.736, y: 0.0, z: -0.288 }), max: Object.freeze({ x: 0.736, y: 2.048, z: 0.288 }) }) }),
  c8_shop_furn_mortar_dosing_desk: Object.freeze({ mod: _p45Mod7, vs: 0.02, span: Object.freeze([92, 86, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.86, y: 0.0, z: -0.42 }), max: Object.freeze({ x: 0.86, y: 1.7, z: 0.42 }) }) }),
  c8_shop_furn_movable_type_press: Object.freeze({ mod: _p45Mod8, vs: 0.016, span: Object.freeze([112, 118, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.768, y: 0.0, z: -0.544 }), max: Object.freeze({ x: 0.768, y: 1.792, z: 0.544 }) }) }),
  c8_shop_furn_pawnbroker_high_desk: Object.freeze({ mod: _p45Mod9, vs: 0.017, span: Object.freeze([113, 122, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8925, y: 0.0, z: -0.4165 }), max: Object.freeze({ x: 0.8925, y: 2.04, z: 0.4165 }) }) }),
  c8_shop_furn_pelt_stretcher_frame: Object.freeze({ mod: _p45Mod10, vs: 0.02, span: Object.freeze([104, 104, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.94, y: 0.0, z: -0.41 }), max: Object.freeze({ x: 0.94, y: 1.98, z: 0.41 }) }) }),
  c8_shop_furn_pitch_resonance_desk: Object.freeze({ mod: _p45Mod11, vs: 0.015, span: Object.freeze([108, 92, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.72, y: 1.305, z: 0.36 }) }) }),
  c8_shop_furn_specimen_glass_case: Object.freeze({ mod: _p45Mod12, vs: 0.02, span: Object.freeze([80, 104, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7, y: 0.0, z: -0.38 }), max: Object.freeze({ x: 0.7, y: 2.04, z: 0.38 }) }) }),
  c8_shop_furn_stepped_book_wall: Object.freeze({ mod: _p45Mod13, vs: 0.022, span: Object.freeze([104, 122, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -1.056, y: 0.0, z: -0.385 }), max: Object.freeze({ x: 1.056, y: 2.618, z: 0.385 }) }) }),
  c8_shop_furn_tactical_sand_table: Object.freeze({ mod: _p45Mod14, vs: 0.018, span: Object.freeze([137, 74, 89]), bounds: Object.freeze({ min: Object.freeze({ x: -1.161, y: 0.0, z: -0.729 }), max: Object.freeze({ x: 1.161, y: 1.296, z: 0.729 }) }) }),
  c8_shop_furn_tailor_cutting_table: Object.freeze({ mod: _p45Mod15, vs: 0.016, span: Object.freeze([148, 104, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.024, y: 0.0, z: -0.544 }), max: Object.freeze({ x: 1.024, y: 1.536, z: 0.544 }) }) }),
  c8_shop_redbrick_hearth_bakery: Object.freeze({ mod: _p45Mod16, vs: 0.08, span: Object.freeze([148, 132, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -4.68 }), max: Object.freeze({ x: 5.16, y: 10.0, z: 4.68 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
