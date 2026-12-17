/**
 * @file src/content/packs/premises/index.js
 * Track C Round C5-02 / Resculpt Wave R3-04 Asset Pack: pack_c1_premises_leasable_blueprints
 * 18 artisan V2 micro-voxel leasable commercial shops, specialty shops (bookshop, alchemy
 * apothecarion, brick-oven bakery, silk dyeworks, clockmaker atelier, glasshouse florist),
 * riverside taverns, blast smithies, residential courtyard cottages, harbor warehouses,
 * coaching inns, subterranean river posts, and suburban vineyard manors built on
 * LeasablePremisesArchetypeBase with VoxelCraftGrid 26-neighbor Baked Vertex AO.
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { LeasablePremisesArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PREMISES_BLUEPRINT_SPECS,
  SHARED_PREMISES_MATERIAL_KEYS,
} from './premisesBlueprintsData.js';
import {
  buildPremisesVisual,
  computePremisesSpatialLayout,
  isCompactHarborFishWarehouse,
  resolveBlueprintVoxelSizeMeters,
} from './premisesGreedyVoxelBuilder.js';
import { upgradePremisesEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './r18_c1_prem_astral_vellum_scriptorium_shop.js';
import * as _p2Mod1 from './r18_c1_prem_canal_hearth_two_story_tavern.js';
import * as _p2Mod2 from './r18_c1_prem_mistfen_skylight_apothecary_lab.js';
import * as _p2Mod3 from './r18_c5_prem_antiquarian_vellum_bookshop.js';
import * as _p2Mod4 from './r18_c5_prem_brass_pendulum_clockmaker_shop.js';
import * as _p2Mod5 from './r18_c5_prem_indigo_loom_silk_dyeworks.js';
import * as _p2Mod6 from './r18_c5_prem_sunlit_bay_florist_conservatory.js';
import * as _p3s2Mod0 from './p3b_c1_prem_bridgehead_stone_general_shop.js';
import * as _p3s2Mod1 from './p3b_c1_prem_copperanvil_blast_smithy_workshop.js';
import * as _p3s2Mod2 from './p3b_c1_prem_emeraldbough_silk_florist_pavilion.js';
import * as _p3s2Mod3 from './p3b_c1_prem_greyharbor_teak_fish_warehouse.js';
import * as _p3s2Mod4 from './p3b_c1_prem_ironthorn_fur_armory_trading_hall.js';
import * as _p3s2Mod5 from './p3b_c1_prem_karst_wharf_subterranean_post.js';
import * as _p3s2Mod6 from './p3b_c1_prem_royal_road_coaching_inn_yard.js';
import * as _p3s2Mod7 from './p3b_c1_prem_sunmeadow_walled_courtyard_cottage.js';
import * as _p3s2Mod8 from './p3b_c1_prem_vineyard_cellar_suburban_manor.js';
import * as _p3s2Mod9 from './p3b_c5_prem_emerald_retort_alchemy_apothecarion.js';
import * as _p3s2Mod10 from './p3b_c5_prem_golden_crust_brick_oven_bakery.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 1000) / 1000,
      y: Math.round(position.y * 1000) / 1000,
      z: Math.round(position.z * 1000) / 1000,
    }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: Math.round(Math.sin(halfYaw) * 10000) / 10000,
            z: 0,
            w: Math.round(Math.cos(halfYaw) * 10000) / 10000,
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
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
        x: Math.round(minX * 1000) / 1000,
        y: Math.round(minY * 1000) / 1000,
        z: Math.round(minZ * 1000) / 1000,
      }),
      max: Object.freeze({
        x: Math.round(maxX * 1000) / 1000,
        y: Math.round(maxY * 1000) / 1000,
        z: Math.round(maxZ * 1000) / 1000,
      }),
    }),
  });
}

function buildPremisesColliders(spec, layout) {
  const { halfW, halfD, doorHalfM, partZ } = layout;
  const wallT = 0.25;
  const frontWallT = 0.5;
  const wallTopY = Math.round(spec.stories * spec.ceilingH * 1000) / 1000;
  const innerDoorHalfM = 0.75; // 1.50m interior partition doorway clearance

  const colliders = [
    makeAabbCollider(
      `${spec.id}_col_wall_back`,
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
      `${spec.id}_col_wall_left`,
      spec.id,
      0,
      'exterior_wall_left',
      -halfW,
      0,
      -halfD + wallT,
      -halfW + wallT,
      wallTopY,
      halfD - frontWallT
    ),
    makeAabbCollider(
      `${spec.id}_col_wall_right`,
      spec.id,
      0,
      'exterior_wall_right',
      halfW - wallT,
      0,
      -halfD + wallT,
      halfW,
      wallTopY,
      halfD - frontWallT
    ),
    makeAabbCollider(
      `${spec.id}_col_wall_front_left`,
      spec.id,
      0,
      'exterior_wall_front_left',
      -halfW,
      0,
      halfD - frontWallT,
      -doorHalfM,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_wall_front_right`,
      spec.id,
      0,
      'exterior_wall_front_right',
      doorHalfM,
      0,
      halfD - frontWallT,
      halfW,
      wallTopY,
      halfD
    ),
    makeAabbCollider(
      `${spec.id}_col_wall_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      -doorHalfM,
      spec.doorClearHeightM,
      halfD - frontWallT,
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
      -innerDoorHalfM,
      spec.ceilingH,
      partZ + wallT
    ),
    makeAabbCollider(
      `${spec.id}_col_partition_right`,
      spec.id,
      0,
      'interior_partition_right',
      innerDoorHalfM,
      0,
      partZ,
      halfW - wallT,
      spec.ceilingH,
      partZ + wallT
    ),
  ];

  return Object.freeze(colliders);
}

function buildPremisesFloors(spec, indexSeed) {
  const ownerNum = 8100 + indexSeed;
  const domainId = spec.premisesCategory === 'subterranean_river_post' ? 1 : 0;
  const spans = [
    Object.freeze({
      id: ownerNum * 10 + 1,
      domainId,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: -0.25,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ];

  if (spec.stories >= 2) {
    spans.push(
      Object.freeze({
        id: ownerNum * 10 + 2,
        domainId,
        floorId: 1,
        ownerId: ownerNum,
        bottomY: Math.round((spec.ceilingH - 0.25) * 1000) / 1000,
        topY: spec.ceilingH,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      }),
      Object.freeze({
        id: ownerNum * 10 + 3,
        domainId,
        floorId: 0,
        ownerId: ownerNum,
        bottomY: 0,
        topY: spec.ceilingH,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 25,
        revision: 1,
      })
    );
  }

  if (spec.hasCellarVault) {
    spans.push(
      Object.freeze({
        id: ownerNum * 10 + 4,
        domainId,
        floorId: -1,
        ownerId: ownerNum,
        bottomY: -2.2,
        topY: -1.75,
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

function buildPremisesPortalsAndRooms(spec, layout) {
  const { halfW, halfD, doorClearWidthM, partZ } = layout;
  const mainPortalId = `${spec.id}_portal_main_entrance`;
  const innerPortalId = `${spec.id}_portal_interior_partition`;
  const stairPortalId = `${spec.id}_portal_upper_landing`;

  const portals = [
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: spec.doorClearHeightM * 0.5, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: spec.doorClearHeightM,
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

  const frontDepth = halfD - 0.5 - (partZ + 0.25);
  const frontCenterZ = (halfD - 0.5 + partZ + 0.25) * 0.5;
  const rearDepth = partZ - (-halfD + 0.25);
  const rearCenterZ = (partZ + (-halfD + 0.25)) * 0.5;

  const rooms = [
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: 0,
          y: spec.ceilingH * 0.5,
          z: Math.round(frontCenterZ * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.25) * 1000) / 1000,
          y: Math.round(spec.ceilingH * 0.5 * 1000) / 1000,
          z: Math.round(Math.max(0.5, frontDepth * 0.5) * 1000) / 1000,
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([2, 3, 4, 5, 7, 8]),
      adjacentPortals: Object.freeze(
        spec.stories >= 2
          ? [mainPortalId, innerPortalId, stairPortalId]
          : [mainPortalId, innerPortalId]
      ),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({
          x: 0,
          y: spec.ceilingH * 0.5,
          z: Math.round(rearCenterZ * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.25) * 1000) / 1000,
          y: Math.round(spec.ceilingH * 0.5 * 1000) / 1000,
          z: Math.round(Math.max(0.5, rearDepth * 0.5) * 1000) / 1000,
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 7, 8]),
      adjacentPortals: Object.freeze([innerPortalId]),
    }),
  ];

  if (spec.stories >= 2) {
    portals.push(
      Object.freeze({
        id: stairPortalId,
        fromRoom: 1,
        toRoom: 3,
        center: Object.freeze({
          x: Math.round((halfW - 0.75) * 1000) / 1000,
          y: spec.ceilingH + 1.125,
          z: Math.round((partZ + 0.5) * 1000) / 1000,
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        width: 1.0,
        height: 2.25,
        thresholdY: spec.ceilingH,
        doorState: 'open',
      })
    );
    rooms.push(
      Object.freeze({
        roomId: 3,
        floorId: 1,
        bounds: Object.freeze({
          center: Object.freeze({
            x: 0,
            y: Math.round(spec.ceilingH * 1.5 * 1000) / 1000,
            z: 0,
          }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.25) * 1000) / 1000,
            y: Math.round(spec.ceilingH * 0.5 * 1000) / 1000,
            z: Math.round((halfD - 0.5) * 1000) / 1000,
          }),
          orientation: IDENTITY_QUAT,
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4, 5]),
        adjacentPortals: Object.freeze([stairPortalId]),
      })
    );
  }

  return {
    portals: Object.freeze(portals),
    rooms: Object.freeze(rooms),
  };
}

function buildPremisesInteractionSockets(spec, layout) {
  const sb = layout.signboardLocalOffset;
  const ws = layout.primaryWorkstationPos;
  const { halfD } = layout;

  const plaqueSocketId = 'premises_lease_plaque';
  const workstationSocketId = 'premises_primary_workstation';
  const entranceSocketId = 'premises_main_entrance';

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_${plaqueSocketId}`,
      socketRole: plaqueSocketId,
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_or_sign_premises_lease_plaque',
      approachLocal: makeSocketTransform(
        `${plaqueSocketId}_approach`,
        { x: sb.x, y: 0, z: sb.z + 0.85 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        plaqueSocketId,
        { x: sb.x, y: sb.y, z: sb.z },
        0
      ),
      exitLocal: makeSocketTransform(
        `${plaqueSocketId}_exit`,
        { x: sb.x, y: 0, z: sb.z + 1.05 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 1.15,
      facingTolerance: 0.55,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),

    Object.freeze({
      id: `${spec.id}_${workstationSocketId}`,
      socketRole: workstationSocketId,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.isCommercialAllowed
        ? 'operate_premises_primary_workstation'
        : 'rest_at_courtyard_hearth_anchor',
      approachLocal: makeSocketTransform(
        `${workstationSocketId}_approach`,
        { x: ws.x, y: 0, z: ws.z + 0.75 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        workstationSocketId,
        { x: ws.x, y: 0.25, z: ws.z },
        0
      ),
      exitLocal: makeSocketTransform(
        `${workstationSocketId}_exit`,
        { x: ws.x + 0.65, y: 0, z: ws.z + 0.75 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.95,
      facingTolerance: 0.45,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),

    Object.freeze({
      id: `${spec.id}_${entranceSocketId}`,
      socketRole: entranceSocketId,
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_or_exit_premises_portal',
      approachLocal: makeSocketTransform(
        `${entranceSocketId}_approach`,
        { x: 0, y: 0, z: halfD + 1.1 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        entranceSocketId,
        { x: 0, y: 0, z: halfD },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `${entranceSocketId}_exit`,
        { x: 0, y: 0, z: halfD - 0.9 },
        Math.PI
      ),
      actorAnchor: 'root',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function createPremisesEntryDescriptor(spec, indexSeed) {
  const layout = computePremisesSpatialLayout(spec);
  const colliders = buildPremisesColliders(spec, layout);
  const floors = buildPremisesFloors(spec, indexSeed);
  const { portals, rooms } = buildPremisesPortalsAndRooms(spec, layout);
  const interactionSockets = buildPremisesInteractionSockets(spec, layout);
  const voxelSizeMeters = resolveBlueprintVoxelSizeMeters(spec);
  const declaredVertices = isCompactHarborFishWarehouse(spec) ? 4500 : 18000;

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
    primaryMaterialIds: Object.freeze([SHARED_PREMISES_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_PREMISES_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([
      SHARED_PREMISES_MATERIAL_KEYS[2],
      SHARED_PREMISES_MATERIAL_KEYS[3],
    ]),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 24000,
    declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_PREMISES_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.premisesCategory,
    polityId: spec.polityId,
    stories: spec.stories,
    massingTopology: spec.massingTopology,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: layout.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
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
      return new LeasablePremisesArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        premisesCategory: spec.premisesCategory,
        isCommercialAllowed: spec.isCommercialAllowed,
        isResidentialAllowed: spec.isResidentialAllowed,
        weeklyRentGp: spec.weeklyRentGp,
        securityDepositGp: spec.securityDepositGp,
        minLeaseWeeks: spec.minLeaseWeeks,
        weeklyUpkeepGp: spec.weeklyUpkeepGp,
        landlordNpcId: spec.landlordNpcId,
        strictRentBounds: true,
        interiorGridSpec: {
          gridW: spec.gridW,
          gridD: spec.gridD,
          ceilingH: spec.ceilingH,
          cellSizeM: spec.cellSizeM,
          entranceCell: {
            x: Math.floor(spec.gridW * 0.5),
            z: spec.gridD - 1,
          },
        },
        signboardAnchorSpec: {
          localOffset: layout.signboardLocalOffset,
          yawRad: 0,
          vacantPlaqueTextZh: spec.vacantPlaqueTextZh,
          defaultShopPlaqueZh: spec.defaultShopPlaqueZh,
        },
        workstationAndTrafficSpec: spec.workstationAndTrafficSpec,
      });
    },

    buildVisual(ctx = {}) {
      return buildPremisesVisual(spec, ctx);
    },
  });
}

const PREMISES_ENTRIES = Object.freeze(
  PREMISES_BLUEPRINT_SPECS.map((spec, idx) =>
    upgradePremisesEntry(createPremisesEntryDescriptor(spec, idx + 1))
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_premises_leasable_blueprints',
  packVersion: '1.0.0',
  domain: 'premises',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['LeasablePremisesArchetypeBase']),
  lazyLoadable: true,
  entries: PREMISES_ENTRIES,

  async load(scope) {
    const instances = PREMISES_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedHandle = Object.freeze({
      packId: 'pack_c1_premises_leasable_blueprints',
      entries: PREMISES_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
        if (scope && !scope.disposed && typeof scope.dispose === 'function') {
          scope.dispose();
        }
      },
    });
    return loadedHandle;
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerLeasablePremisesArchetype !== 'function') {
      throw new TypeError(
        '[pack_c1_premises_leasable_blueprints] registerInto requires a WorldContentRegistry with registerLeasablePremisesArchetype()'
      );
    }
    let count = 0;
    for (const entry of PREMISES_ENTRIES) {
      registry.registerLeasablePremisesArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },
});

export {
  NINE_CANONICAL_POLITY_IDS,
  PREMISES_BLUEPRINT_SPECS,
  SHARED_PREMISES_MATERIAL_KEYS,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c1_prem_astral_vellum_scriptorium_shop: Object.freeze({ mod: _p2Mod0, vs: 0.1, span: Object.freeze([126, 116, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.35 }), max: Object.freeze({ x: 5.2, y: 11.6, z: 4.35 }) }), kineticParts: [{"node": "scriptorium_roof_astrolabe", "mode": "rotate", "axis": [0, 1, 0]}, {"node": "scriptorium_swing_sign", "mode": "rotate", "axis": [1, 0, 0]}] }),
  c1_prem_canal_hearth_two_story_tavern: Object.freeze({ mod: _p2Mod1, vs: 0.0625, span: Object.freeze([200, 176, 164]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5938, y: 0.0, z: -4.1875 }), max: Object.freeze({ x: 5.5938, y: 10.1875, z: 4.1875 }) }), kineticParts: [{"node": "canal_tavern_swing_sign", "mode": "hinge", "axis": "z"}, {"node": "canal_tavern_chimney_vane", "mode": "hinge", "axis": "y"}], furnishingMeta: {"entryId": "c1_prem_canal_hearth_two_story_tavern", "interactionSockets": [{"id": "socket_canal_tavern_portal", "actionId": "enter_canal_hearth_tavern", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.1875, "z": 2.375}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}}, {"id": "socket_canal_tavern_sign_control", "actionId": "toggle_canal_tavern_swing_sign", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -4.125, "y": 0, "z": 3}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -4.125, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -4.125, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}}, {"id": "socket_canal_tavern_chimney_vane", "actionId": "inspect_canal_tavern_chimney_vane", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -2.25, "y": 3.625, "z": -3}, "yawRad": 0}, "approachLocal": {"position": {"x": -2.25, "y": 3.625, "z": -2.5}, "yawRad": 0}, "exitLocal": {"position": {"x": -2.25, "y": 3.625, "z": -2.5}, "yawRad": 0}}, {"id": "socket_canal_tavern_lease_plaque", "actionId": "read_canal_tavern_plaque", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.375, "y": 0.1875, "z": 2.5}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.375, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.375, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}}]} }),
  c1_prem_mistfen_skylight_apothecary_lab: Object.freeze({ mod: _p2Mod2, vs: 0.125, span: Object.freeze([96, 96, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0625, y: 0.0, z: -4.9375 }), max: Object.freeze({ x: 5.0625, y: 11.5, z: 4.9375 }) }), kineticParts: [{"node": "apothecary_skylight_vent", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "apothecary_swing_sign", "mode": "pendulum", "axis": [1, 0, 0]}] }),
  c5_prem_antiquarian_vellum_bookshop: Object.freeze({ mod: _p2Mod3, vs: 0.125, span: Object.freeze([96, 104, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -4.9375, y: 0.0, z: -5.25 }), max: Object.freeze({ x: 4.9375, y: 11.375, z: 5.25 }) }), kineticParts: [{"node": "bookshop_swing_sign", "mode": "pendulum", "axis": [1, 0, 0]}, {"node": "bookshop_attic_shutter", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c5_prem_brass_pendulum_clockmaker_shop: Object.freeze({ mod: _p2Mod4, vs: 0.0625, span: Object.freeze([176, 164, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -4.75, y: 0.0, z: -4.0938 }), max: Object.freeze({ x: 4.75, y: 10.25, z: 4.0938 }) }), kineticParts: [{"node": "clockmaker_facade_pendulum", "mode": "pendulum", "axis": [0, 0, 1]}, {"node": "clockmaker_dial_hand", "mode": "spin", "axis": [0, 0, 1]}, {"node": "clockmaker_shop_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c5_prem_indigo_loom_silk_dyeworks: Object.freeze({ mod: _p2Mod5, vs: 0.0625, span: Object.freeze([184, 160, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -4.875, y: 0.0, z: -4.1563 }), max: Object.freeze({ x: 4.875, y: 10.0, z: 4.1563 }) }), kineticParts: [{"node": "dyeworks_drying_hoist_bar", "mode": "actuator", "axis": [0, 1, 0]}, {"node": "dyeworks_swing_sign", "mode": "pendulum", "axis": [1, 0, 0]}, {"node": "dyeworks_shop_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c5_prem_sunlit_bay_florist_conservatory: Object.freeze({ mod: _p2Mod6, vs: 0.0625, span: Object.freeze([176, 166, 164]), bounds: Object.freeze({ min: Object.freeze({ x: -4.2813, y: 0.0, z: -3.9688 }), max: Object.freeze({ x: 4.2813, y: 10.0625, z: 3.9688 }) }), kineticParts: [{"node": "florist_roof_vent_leaf", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "florist_swing_sign", "mode": "hinge", "axis": [0, 0, 1]}], furnishingMeta: {"id": "c5_prem_sunlit_bay_florist_conservatory", "name": "晴湾花艺温室商铺", "nameEn": "Sunlit Bay Florist Conservatory", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_florist_main_portal", "actionId": "enter_sunlit_bay_florist", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 4}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}}, {"id": "socket_florist_roof_vent_control", "actionId": "toggle_conservatory_roof_vent", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 3.375, "z": -0.25}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 3.375, "z": 0.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 3.375, "z": 0.5}, "yawRad": 3.141592653589793}}, {"id": "socket_florist_swing_sign", "actionId": "inspect_florist_swing_sign", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.25, "y": 0, "z": 4}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.25, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.25, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}}, {"id": "socket_florist_sign_read", "actionId": "read_florist_shop_sign", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.25, "y": 0, "z": 4}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.25, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.25, "y": 0, "z": 4.5}, "yawRad": 3.141592653589793}}]} }),
  c1_prem_bridgehead_stone_general_shop: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([168, 124, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -5.72, y: 0.0, z: -4.28 }), max: Object.freeze({ x: 5.72, y: 9.68, z: 4.28 }) }), kineticParts: [{"id": "shop_oak_front_door", "node": "shop_oak_front_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [0.96, 0.24, 1.44], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.8}, {"id": "shop_balance_signboard", "node": "shop_balance_signboard", "kind": "pendulum", "axis": [1, 0, 0], "pivot": [0.64, 3.04, 3.52], "amplitudeRad": 0.14, "speedRadPerSec": 1.6}, {"id": "shop_roof_vane", "node": "shop_roof_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [-2.56, 8.72, -1.12], "speedRadPerSec": 0.4}], furnishingMeta: {"category": "bridgehead_stone_general_shop", "stories": 2, "floors": 2, "storageProfile": {"kind": "general_shop_inventory", "slots": 24}, "interactionSockets": [{"id": "sock_main_corner_shop_door", "kind": "portal", "position": {"x": 1.84, "y": 0.16, "z": 1.6}, "approachLocal": {"position": {"x": 1.84, "y": 0.16, "z": 2.4}}, "contactLocal": {"position": {"x": 1.84, "y": 0.16, "z": 1.6}}, "exitLocal": {"position": {"x": 1.84, "y": 0.16, "z": 0.96}}, "facingDeg": 180}, {"id": "sock_balance_signboard", "kind": "control", "position": {"x": 0.64, "y": 0.16, "z": 3.68}, "approachLocal": {"position": {"x": 0.64, "y": 0.16, "z": 4.16}}, "contactLocal": {"position": {"x": 0.64, "y": 0.16, "z": 3.68}}, "exitLocal": {"position": {"x": 0.64, "y": 0.16, "z": 4.16}}, "facingDeg": 180}, {"id": "sock_shop_sales_counter", "kind": "counter", "position": {"x": 0, "y": 0.16, "z": -0.8}, "approachLocal": {"position": {"x": 0.64, "y": 0.16, "z": -0.48}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": -0.8}}, "exitLocal": {"position": {"x": 0.8, "y": 0.16, "z": -0.32}}, "facingDeg": 270}, {"id": "sock_ground_shelf_storage", "kind": "storage", "position": {"x": -4.16, "y": 0.16, "z": -0.8}, "approachLocal": {"position": {"x": -3.52, "y": 0.16, "z": -0.8}}, "contactLocal": {"position": {"x": -4.16, "y": 0.16, "z": -0.8}}, "exitLocal": {"position": {"x": -3.36, "y": 0.16, "z": -0.48}}, "facingDeg": 270}, {"id": "sock_upper_wing_storeroom", "kind": "storage", "position": {"x": -2.88, "y": 3.28, "z": 2.4}, "approachLocal": {"position": {"x": -2.88, "y": 3.28, "z": 1.6}}, "contactLocal": {"position": {"x": -2.88, "y": 3.28, "z": 2.4}}, "exitLocal": {"position": {"x": -2.88, "y": 3.28, "z": 1.44}}, "facingDeg": 180}]} }),
  c1_prem_copperanvil_blast_smithy_workshop: Object.freeze({ mod: _p3s2Mod1, vs: 0.08, span: Object.freeze([176, 136, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -6.44, y: 0.0, z: -4.56 }), max: Object.freeze({ x: 6.44, y: 10.64, z: 4.56 }) }), kineticParts: [{"node": "copperanvil_swing_sign", "mode": "hinge", "axis": [0, 0, 1], "pivot": [-3.2, 2.72, 2.64], "amplitude": 0.14, "speed": 0.65}, {"node": "copperanvil_blast_bellows_lever", "mode": "hinge", "axis": [0, 0, 1], "pivot": [-3.52, 1.44, -3.28], "amplitude": 0.45, "speed": 0.5}], furnishingMeta: {"interactionSockets": [{"id": "sock_smithy_main_door", "approachLocal": {"position": {"x": -1.6, "y": 0.16, "z": 3}}, "contactLocal": {"position": {"x": -1.6, "y": 0.16, "z": 2.2}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": 1.4}}}, {"id": "sock_anvil_swing_sign", "approachLocal": {"position": {"x": -3.2, "y": 0.16, "z": 3.16}}, "contactLocal": {"position": {"x": -3.2, "y": 1.92, "z": 2.76}}, "exitLocal": {"position": {"x": -3.2, "y": 0.16, "z": 3.32}}, "part": "copperanvil_swing_sign"}, {"id": "sock_blast_bellows_lever", "approachLocal": {"position": {"x": -3.04, "y": 0.16, "z": -3.28}}, "contactLocal": {"position": {"x": -3.36, "y": 1.44, "z": -3.28}}, "exitLocal": {"position": {"x": -2.88, "y": 0.16, "z": -3.28}}, "part": "copperanvil_blast_bellows_lever"}, {"id": "sock_quench_trough", "approachLocal": {"position": {"x": -4.16, "y": 0.16, "z": 3.96}}, "contactLocal": {"position": {"x": -4.16, "y": 0.8, "z": 3.56}}, "exitLocal": {"position": {"x": -4.16, "y": 0.16, "z": 4.12}}}, {"id": "sock_guild_charter_plaque", "approachLocal": {"position": {"x": -1.6, "y": 0.16, "z": 3}}, "contactLocal": {"position": {"x": -1.6, "y": 2.08, "z": 2.44}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": 3.16}}}]} }),
  c1_prem_emeraldbough_silk_florist_pavilion: Object.freeze({ mod: _p3s2Mod2, vs: 0.08, span: Object.freeze([160, 148, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -5.48, y: 0.0, z: -4.52 }), max: Object.freeze({ x: 5.48, y: 11.12, z: 4.52 }) }), kineticParts: [{"node": "florist_flower_branch_sign", "mode": "hinge", "axis": [0, 0, 1], "pivot": [1.88, 2.8, 4.12], "amplitude": 0.08, "speed": 1.1}], furnishingMeta: {"interactionSockets": [{"id": "sock_florist_main_entrance", "approachLocal": {"position": {"x": -0.04, "y": 0.16, "z": 4.44}}, "contactLocal": {"position": {"x": -0.04, "y": 0.16, "z": 3.48}}, "exitLocal": {"position": {"x": -0.04, "y": 0.16, "z": 2.68}}}, {"id": "sock_florist_rear_door", "approachLocal": {"position": {"x": -0.04, "y": 0.16, "z": -4.68}}, "contactLocal": {"position": {"x": -0.04, "y": 0.16, "z": -3.88}}, "exitLocal": {"position": {"x": -0.04, "y": 0.16, "z": -3.08}}}, {"id": "sock_florist_flower_sign", "approachLocal": {"position": {"x": 1.88, "y": 0.16, "z": 4.6}}, "contactLocal": {"position": {"x": 1.88, "y": 2.24, "z": 4.12}}, "exitLocal": {"position": {"x": 1.88, "y": 0.16, "z": 4.76}}, "part": "florist_flower_branch_sign"}, {"id": "sock_florist_silk_counter", "approachLocal": {"position": {"x": -1.16, "y": 0.16, "z": -0.84}}, "contactLocal": {"position": {"x": -1.96, "y": 0.88, "z": -0.84}}, "exitLocal": {"position": {"x": -1, "y": 0.16, "z": -0.84}}}, {"id": "sock_florist_botanical_hearth", "approachLocal": {"position": {"x": -3.8, "y": 0.16, "z": -2.76}}, "contactLocal": {"position": {"x": -3.8, "y": 0.64, "z": -3.4}}, "exitLocal": {"position": {"x": -3.8, "y": 0.16, "z": -2.44}}}]} }),
  c1_prem_greyharbor_teak_fish_warehouse: Object.freeze({ mod: _p3s2Mod3, vs: 0.1, span: Object.freeze([144, 112, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -6.25, y: 0.0, z: -4.75 }), max: Object.freeze({ x: 6.25, y: 11.0, z: 4.75 }) }), kineticParts: [{"node": "gable_hoist_pulley", "kind": "gable_hoist_pulley", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 7, 4.3], "amplitude": 0.14, "periodSec": 4.8, "phase": 0.3}, {"node": "harbor_cupola_vane", "kind": "harbor_cupola_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [0, 10.6, 0], "amplitude": 0.85, "periodSec": 7.4, "phase": 1.2}], furnishingMeta: {"buildingRole": "harbor_fish_warehouse", "storageProfile": {"kind": "harbor_fish_cargo_hold", "slots": 32}, "interactionSockets": [{"id": "socket_wharf_loading_south", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.6}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.7}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.8}}}, {"id": "socket_fish_tally_desk", "role": "counter", "approachLocal": {"position": {"x": -2.4, "y": 0, "z": -1}}, "contactLocal": {"position": {"x": -2.4, "y": 0, "z": -1.6}}, "exitLocal": {"position": {"x": -2.4, "y": 0, "z": -0.6}}}, {"id": "socket_salted_fish_crates", "role": "storage", "approachLocal": {"position": {"x": 3.2, "y": 3.4, "z": -0.2}}, "contactLocal": {"position": {"x": 3.2, "y": 3.4, "z": 0.4}}, "exitLocal": {"position": {"x": 3.2, "y": 3.4, "z": -0.6}}}, {"id": "socket_loading_dock_pad", "role": "cargo", "approachLocal": {"position": {"x": 0, "y": 0, "z": 1.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 0.8}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 1.8}}}, {"id": "socket_gable_hoist_pulley", "role": "control", "part": "gable_hoist_pulley", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.4}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.2}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.6}}}, {"id": "socket_harbor_cupola_vane", "role": "control", "part": "harbor_cupola_vane", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 1.2}}, "contactLocal": {"position": {"x": 0, "y": 3.4, "z": 0.8}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 1.6}}}]} }),
  c1_prem_ironthorn_fur_armory_trading_hall: Object.freeze({ mod: _p3s2Mod4, vs: 0.1, span: Object.freeze([136, 106, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -6.05, y: 0.0, z: -4.3 }), max: Object.freeze({ x: 6.05, y: 10.1, z: 4.3 }) }), kineticParts: [], furnishingMeta: {"culture": "ironthorn", "wealthTier": 3, "theme": "ironthorn_fur_armory_trading_hall", "interactionSockets": [{"id": "sock_main_trading_portal", "kind": "door_entry", "label": "铁荆商行南翼正门", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_armory_repair_bench", "kind": "workstation", "label": "一楼军械整备与皮甲台", "approachLocal": {"position": {"x": 0.8, "y": 0, "z": -0.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.8, "y": 0.9, "z": -0.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.8, "y": 0, "z": 0}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_north_hearth_light", "kind": "hearth_light", "label": "西北厚石壁炉与炉火", "approachLocal": {"position": {"x": -3.5, "y": 0, "z": -2.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -3.5, "y": 0.6, "z": -3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -3.5, "y": 0, "z": -2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_halberd_signboard", "kind": "text_lectern", "label": "交叉锻铁戟商行招牌", "approachLocal": {"position": {"x": -2.8, "y": 0, "z": 4.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.6, "y": 1.6, "z": 3.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.8, "y": 0, "z": 4.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_merchant_accounting_ledger", "kind": "clue_desk", "label": "二楼掌柜账房货单名册", "approachLocal": {"position": {"x": 0, "y": 3.4, "z": 1.8}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "contactLocal": {"position": {"x": 0, "y": 4.2, "z": 2.5}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}, "exitLocal": {"position": {"x": 0, "y": 3.4, "z": 1.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}}, {"id": "sock_loft_guard_cot", "kind": "bed_rest", "label": "二楼守夜掌柜行军木榻", "approachLocal": {"position": {"x": -3.4, "y": 3.4, "z": -0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -4.4, "y": 3.9, "z": -0.8}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -3.2, "y": 3.4, "z": -0.8}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}]} }),
  c1_prem_karst_wharf_subterranean_post: Object.freeze({ mod: _p3s2Mod5, vs: 0.1, span: Object.freeze([140, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -5.85, y: 0.0, z: -4.95 }), max: Object.freeze({ x: 5.85, y: 10.7, z: 4.95 }) }), kineticParts: [{"node": "karst_miner_lantern_sign", "kind": "karst_miner_lantern_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [2.2, 3.2, 3.3], "amplitude": 0.18, "periodSec": 4.2, "phase": 0.3}, {"node": "wharf_cargo_derrick", "kind": "wharf_cargo_derrick", "mode": "rotate", "axis": [0, 1, 0], "pivot": [-1.6, 3, 3.4], "amplitude": 0.55, "periodSec": 8, "phase": 1}], furnishingMeta: {"buildingRole": "subterranean_river_post", "storageProfile": {"kind": "karst_relic_vault", "slots": 24}, "interactionSockets": [{"id": "socket_wharf_main_door", "role": "entrance", "approachLocal": {"position": {"x": 0, "y": 0.8, "z": 3.5}}, "contactLocal": {"position": {"x": 0, "y": 0.8, "z": 3}}, "exitLocal": {"position": {"x": 0, "y": 0.8, "z": 2.2}}}, {"id": "socket_wharf_trading_counter", "role": "counter", "approachLocal": {"position": {"x": -0.4, "y": 0.8, "z": -1}}, "contactLocal": {"position": {"x": -0.4, "y": 0.8, "z": -1.6}}, "exitLocal": {"position": {"x": -0.4, "y": 0.8, "z": -0.6}}}, {"id": "socket_karst_relic_vault", "role": "storage", "approachLocal": {"position": {"x": 3.2, "y": 4.2, "z": -1}}, "contactLocal": {"position": {"x": 3.2, "y": 4.2, "z": -0.4}}, "exitLocal": {"position": {"x": 3.2, "y": 4.2, "z": -1.4}}}, {"id": "socket_karst_miner_lantern_sign", "role": "control", "part": "karst_miner_lantern_sign", "approachLocal": {"position": {"x": 2.2, "y": 0.8, "z": 3.5}}, "contactLocal": {"position": {"x": 2.2, "y": 0.8, "z": 3.3}}, "exitLocal": {"position": {"x": 2.2, "y": 0.8, "z": 3.7}}}, {"id": "socket_wharf_cargo_derrick", "role": "control", "part": "wharf_cargo_derrick", "approachLocal": {"position": {"x": -1, "y": 0.8, "z": 3.4}}, "contactLocal": {"position": {"x": -1.4, "y": 0.8, "z": 3.4}}, "exitLocal": {"position": {"x": -0.6, "y": 0.8, "z": 3.4}}}]} }),
  c1_prem_royal_road_coaching_inn_yard: Object.freeze({ mod: _p3s2Mod6, vs: 0.08, span: Object.freeze([184, 144, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -6.48, y: 0.0, z: -4.6 }), max: Object.freeze({ x: 6.48, y: 10.8, z: 4.6 }) }), kineticParts: [{"node": "inn_carriage_wheel_sign", "mode": "hinge", "axis": [1, 0, 0], "pivot": [0.6, 2.8, 3.8], "amplitude": 0.085, "speed": 1.05}], furnishingMeta: {"interactionSockets": [{"id": "sock_inn_main_portal", "approachLocal": {"position": {"x": -1.96, "y": 0.16, "z": 1.56}}, "contactLocal": {"position": {"x": -1.96, "y": 0.16, "z": 0.6}}, "exitLocal": {"position": {"x": -1.96, "y": 0.16, "z": -0.2}}}, {"id": "sock_inn_wheel_sign", "approachLocal": {"position": {"x": 0.6, "y": 0.16, "z": 4.44}}, "contactLocal": {"position": {"x": 0.6, "y": 2.24, "z": 3.8}}, "exitLocal": {"position": {"x": 0.6, "y": 0.16, "z": 4.6}}, "part": "inn_carriage_wheel_sign"}, {"id": "sock_inn_taproom_counter", "approachLocal": {"position": {"x": -4.04, "y": 0.16, "z": -1.16}}, "contactLocal": {"position": {"x": -4.84, "y": 0.88, "z": -1.16}}, "exitLocal": {"position": {"x": -3.88, "y": 0.16, "z": -1.16}}}, {"id": "sock_inn_watering_trough", "approachLocal": {"position": {"x": -0.36, "y": 0.16, "z": 1.88}}, "contactLocal": {"position": {"x": -0.36, "y": 0.64, "z": 2.36}}, "exitLocal": {"position": {"x": -0.36, "y": 0.16, "z": 1.72}}}, {"id": "sock_inn_taproom_hearth", "approachLocal": {"position": {"x": -3.8, "y": 0.16, "z": -3.08}}, "contactLocal": {"position": {"x": -3.8, "y": 0.64, "z": -3.72}}, "exitLocal": {"position": {"x": -3.8, "y": 0.16, "z": -2.76}}}]} }),
  c1_prem_sunmeadow_walled_courtyard_cottage: Object.freeze({ mod: _p3s2Mod7, vs: 0.08, span: Object.freeze([152, 124, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -5.44 }), max: Object.freeze({ x: 5.16, y: 9.68, z: 5.44 }) }), kineticParts: [{"id": "cottage_oak_front_door", "node": "cottage_oak_front_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.88, 0.24, 0.96], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.8}, {"id": "cottage_courtyard_gate", "node": "cottage_courtyard_gate", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.88, 0.24, 5.12], "minAngleRad": 0, "maxAngleRad": 1.5, "speedRadPerSec": 1.6}, {"id": "cottage_rooster_vane", "node": "cottage_rooster_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 8.88, -1.92], "speedRadPerSec": 0.42}], furnishingMeta: {"category": "sunmeadow_walled_courtyard_cottage", "stories": 2, "floors": 2, "storageProfile": {"kind": "cottage_larder_and_chest", "slots": 16}, "interactionSockets": [{"id": "sock_main_cottage_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 1.12}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 1.92}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 1.12}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 0.48}}, "facingDeg": 180}, {"id": "sock_courtyard_gate", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 5.28}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 5.92}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 5.28}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 4.64}}, "facingDeg": 180}, {"id": "sock_hearth_table", "kind": "station", "position": {"x": -1.12, "y": 0.16, "z": -1.76}, "approachLocal": {"position": {"x": -0.32, "y": 0.16, "z": -1.44}}, "contactLocal": {"position": {"x": -1.12, "y": 0.16, "z": -1.76}}, "exitLocal": {"position": {"x": -0.16, "y": 0.16, "z": -1.12}}, "facingDeg": 270}, {"id": "sock_pantry_storage", "kind": "storage", "position": {"x": -3.52, "y": 0.16, "z": -3.84}, "approachLocal": {"position": {"x": -2.88, "y": 0.16, "z": -3.52}}, "contactLocal": {"position": {"x": -3.52, "y": 0.16, "z": -3.84}}, "exitLocal": {"position": {"x": -2.72, "y": 0.16, "z": -3.2}}, "facingDeg": 270}, {"id": "sock_loft_chest", "kind": "storage", "position": {"x": -2.56, "y": 3.28, "z": -1.92}, "approachLocal": {"position": {"x": -1.76, "y": 3.28, "z": -1.92}}, "contactLocal": {"position": {"x": -2.56, "y": 3.28, "z": -1.92}}, "exitLocal": {"position": {"x": -1.6, "y": 3.28, "z": -1.6}}, "facingDeg": 270}]} }),
  c1_prem_vineyard_cellar_suburban_manor: Object.freeze({ mod: _p3s2Mod8, vs: 0.08, span: Object.freeze([192, 148, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -6.4, y: 0.0, z: -5.48 }), max: Object.freeze({ x: 6.4, y: 11.36, z: 5.48 }) }), kineticParts: [{"node": "vineyard_manor_cellar_door", "mode": "hinge", "axis": [0, 1, 0], "pivot": [0.88, 1.36, -4.48], "amplitude": 1.35, "speed": 0.4}, {"node": "vineyard_manor_estate_sign", "mode": "pendulum", "axis": [1, 0, 0], "pivot": [2, 2.72, 5.12], "amplitude": 0.25, "speed": 0.6}, {"node": "vineyard_manor_ridge_vane", "mode": "spin", "axis": [0, 1, 0], "pivot": [0.08, 10.08, -0.16], "amplitude": 6.2832, "speed": 0.35}], furnishingMeta: {"category": "vineyard_manor_premises", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_south_portico_door", "role": "door", "label": "庄园门廊主大门", "at": [0.08, 1.28, 3.52], "approachLocal": {"position": {"x": 0.08, "y": 0.48, "z": 4.52}}, "contactLocal": {"position": {"x": 0.08, "y": 1.28, "z": 3.52}}, "exitLocal": {"position": {"x": 0.08, "y": 0.48, "z": 4.52}}}, {"id": "sock_north_cellar_door", "role": "door", "label": "北侧拱顶酒窖橡木门", "at": [0.08, 1.28, -4.64], "approachLocal": {"position": {"x": 0.08, "y": 0.48, "z": -5.64}}, "contactLocal": {"position": {"x": 0.08, "y": 1.28, "z": -4.64}}, "exitLocal": {"position": {"x": 0.08, "y": 0.48, "z": -5.64}}}, {"id": "sock_estate_sign", "role": "control", "label": "葡萄串锻铁庄园悬牌", "at": [2, 2.08, 5.12], "approachLocal": {"position": {"x": 2, "y": 1.28, "z": 6.02}}, "contactLocal": {"position": {"x": 2, "y": 2.08, "z": 5.12}}, "exitLocal": {"position": {"x": 2, "y": 1.28, "z": 6.02}}}, {"id": "sock_ridge_vane", "role": "control", "label": "庄园屋脊风标", "at": [0.08, 10.08, -0.16], "approachLocal": {"position": {"x": 0.08, "y": 9.28, "z": 0.64}}, "contactLocal": {"position": {"x": 0.08, "y": 10.08, "z": -0.16}}, "exitLocal": {"position": {"x": 0.08, "y": 9.28, "z": 0.64}}}, {"id": "sock_vintage_plaque", "role": "text", "label": "私酿年份庄园铭牌", "at": [-1.52, 1.6, 3.52], "approachLocal": {"position": {"x": -1.52, "y": 0.8, "z": 4.42}}, "contactLocal": {"position": {"x": -1.52, "y": 1.6, "z": 3.52}}, "exitLocal": {"position": {"x": -1.52, "y": 0.8, "z": 4.42}}}]} }),
  c5_prem_emerald_retort_alchemy_apothecarion: Object.freeze({ mod: _p3s2Mod9, vs: 0.1, span: Object.freeze([132, 116, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -5.55, y: 0.0, z: -4.35 }), max: Object.freeze({ x: 5.55, y: 11.5, z: 4.35 }) }), kineticParts: [{"node": "apothecary_retort_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [0, 3.7, 4.4], "amplitude": 0.14, "speed": 0.9}, {"node": "apothecary_flue_cowl", "mode": "rotate", "axis": [0, 1, 0], "pivot": [-5, 10.9, 0], "amplitude": 3.1416, "speed": 0.45}], furnishingMeta: {"entryId": "c5_prem_emerald_retort_alchemy_apothecarion", "roomType": "apothecary_lab", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_apothecary_entrance", "role": "apothecary_main_entrance", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.9}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.4}, "facingRad": 3.141592653589793}}, {"id": "sock_potion_counter", "role": "apothecary_dispensary_counter", "approachLocal": {"position": {"x": 1.4, "y": 0, "z": 0.8}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 1.4, "y": 0, "z": 0}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.4, "y": 0, "z": 1.2}, "facingRad": 3.141592653589793}}, {"id": "sock_distillation_bench", "role": "alchemy_distillation_station", "approachLocal": {"position": {"x": 0.8, "y": 3.8, "z": 0.8}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0.8, "y": 3.8, "z": 0}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0.8, "y": 3.8, "z": 1.2}, "facingRad": 3.141592653589793}}, {"id": "sock_retort_sign", "role": "apothecary_retort_sign_control", "part": "apothecary_retort_sign", "approachLocal": {"position": {"x": 0, "y": 0, "z": 5.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 5.8}, "facingRad": 3.141592653589793}}, {"id": "sock_flue_cowl", "role": "alchemy_flue_cowl_control", "part": "apothecary_flue_cowl", "approachLocal": {"position": {"x": -5.8, "y": 0, "z": 0}, "facingRad": 1.5708}, "contactLocal": {"position": {"x": -5.5, "y": 0, "z": 0}, "facingRad": 1.5708}, "exitLocal": {"position": {"x": -6.1, "y": 0, "z": 0}, "facingRad": 1.5708}}]} }),
  c5_prem_golden_crust_brick_oven_bakery: Object.freeze({ mod: _p3s2Mod10, vs: 0.1, span: Object.freeze([124, 106, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -5.3, y: 0.0, z: -3.95 }), max: Object.freeze({ x: 5.3, y: 9.9, z: 3.95 }) }), kineticParts: [], furnishingMeta: {"culture": "morningstar", "wealthTier": 3, "theme": "golden_crust_brick_oven_bakery", "interactionSockets": [{"id": "sock_bakery_south_portal", "kind": "door_entry", "label": "面包房临街正门", "approachLocal": {"position": {"x": 0.5, "y": 0, "z": 4.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.5, "y": 0, "z": 3.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.5, "y": 0, "z": 2.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_brick_bread_oven", "kind": "workstation", "label": "西侧红砖拱顶柴火面包烤炉", "approachLocal": {"position": {"x": -2.6, "y": 0, "z": -0.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -3.3, "y": 1, "z": -0.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -2.4, "y": 0, "z": -0.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_bakery_portico_lanterns", "kind": "hearth_light", "label": "烤炉暖火与临街门廊提灯", "approachLocal": {"position": {"x": 1.7, "y": 0, "z": 3.9}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 1.7, "y": 1.4, "z": 3.5}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1.7, "y": 0, "z": 4.1}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_baker_loft_bed", "kind": "bed_rest", "label": "二层烘焙师居室木床", "approachLocal": {"position": {"x": -1.6, "y": 3.4, "z": 1.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -2.6, "y": 3.9, "z": 1.4}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -1.4, "y": 3.4, "z": 1.4}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_wheat_signboard", "kind": "text_lectern", "label": "麦穗木雕悬招与每日烤炉价目", "approachLocal": {"position": {"x": -1, "y": 0, "z": 4}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1, "y": 1.8, "z": 3.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1, "y": 0, "z": 4.2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_baker_recipe_desk", "kind": "clue_desk", "label": "二层酸种发酵配方与供货账本", "approachLocal": {"position": {"x": 0.4, "y": 3.4, "z": -1.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0.4, "y": 4.2, "z": -2.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0.4, "y": 3.4, "z": -1.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
