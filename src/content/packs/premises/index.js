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
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
