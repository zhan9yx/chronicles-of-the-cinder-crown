/**
 * @file src/content/packs/premises/index.js
 * Track C Round C5-02 Asset Pack: pack_c1_premises_leasable_blueprints
 * 18 artisan micro-voxel leasable commercial shops, specialty shops (bookshop, alchemy
 * apothecarion, brick-oven bakery, silk dyeworks, clockmaker atelier, glasshouse florist),
 * riverside taverns, blast smithies, residential courtyard cottages, harbor warehouses,
 * coaching inns, subterranean river posts, and suburban vineyard manors built on
 * LeasablePremisesArchetypeBase with 10-layer MagicaVoxel facade relief grammar.
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { LeasablePremisesArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  PREMISES_BLUEPRINT_SPECS,
  SHARED_PREMISES_MATERIAL_KEYS,
} from './premisesBlueprintsData.js';
import {
  VOXEL_SIZE_METERS,
  buildPremisesVisual,
  computePremisesSpatialLayout,
} from './premisesGreedyVoxelBuilder.js';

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
  const { halfW, halfD, doorHalfVox, partitionIz } = layout;
  const wallT = VOXEL_SIZE_METERS;
  const frontWallT = VOXEL_SIZE_METERS * 2;
  const wallTopY = Math.round(spec.stories * spec.ceilingH * 1000) / 1000;
  const doorHalfM = Math.round(doorHalfVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const partZ = partitionIz * VOXEL_SIZE_METERS;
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
  const { halfW, halfD, doorVoxW, partitionIz } = layout;
  const partZ = partitionIz * VOXEL_SIZE_METERS;
  const clearDoorWidthM = Math.round(doorVoxW * VOXEL_SIZE_METERS * 1000) / 1000;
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
      width: clearDoorWidthM,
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
  const actualDoorClearWidthM = Math.round(layout.doorVoxW * VOXEL_SIZE_METERS * 1000) / 1000;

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
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_PREMISES_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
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
    doorClearWidthM: actualDoorClearWidthM,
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
  PREMISES_BLUEPRINT_SPECS.map((spec, idx) => createPremisesEntryDescriptor(spec, idx + 1))
);

export const pack = Object.freeze({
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

export default pack;
