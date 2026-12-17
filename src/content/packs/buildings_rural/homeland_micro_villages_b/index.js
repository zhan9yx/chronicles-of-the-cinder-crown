/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/index.js
 * Wave 7 Round C7 Agent 5 / Wave R4 V2 Resculpted Asset Pack: `pack_c7_homeland_micro_villages_b`
 * 24 ten-layer four-sided MagicaVoxel homeland starter buildings spanning 8 peoples and
 * secret-realm enclaves (Drow, Duergar, Gnome, Halfling, Tiefling, Marsh Lizardfolk,
 * Catfolk, Ridgeborn & Woodland Giant) under domain `buildings_rural`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  LeasablePremisesArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  HOMELAND_VILLAGES_B_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_HOMELAND_B_MATERIAL_KEYS,
} from './homelandVillagesBSpecs.js';
import {
  VOXEL_SIZE_METERS,
  buildHomelandBuildingVisual,
  computeHomelandBuildingLayout,
  inspectHomelandMeshReliefMetrics,
  isCompactFishBucketHomeland,
} from './homelandVillagesBVoxelBuilder.js';
import { upgradeHomelandBEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c7_homeb_lizardfolk_smokefish_bamboo_hut.js';
import * as _p2Mod1 from './r18_c7_homeb_ridgeborn_boulder_windbreak_hall.js';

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

function buildHomelandColliders(spec, layout) {
  const { halfW, halfD, doorHalfVox, storyVox, partitionIz } = layout;
  const wallT = layout.wallThicknessM ?? VOXEL_SIZE_METERS * 3;
  const wallTopY = Math.round(spec.stories * storyVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const doorHalfM = Math.round(doorHalfVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const partZ = Math.round(partitionIz * VOXEL_SIZE_METERS * 1000) / 1000;
  const storyHeightM = Math.round(storyVox * VOXEL_SIZE_METERS * 1000) / 1000;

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
      partZ + VOXEL_SIZE_METERS * 2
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
      partZ + VOXEL_SIZE_METERS * 2
    ),
  ]);
}

function buildHomelandFloors(spec, layout, indexSeed) {
  const ownerNum = 9750 + indexSeed;
  const storyHeightM = layout.storyVox * VOXEL_SIZE_METERS;
  const groundBottomY = layout.gameplayMinY ?? layout.bounds.min.y;
  const spans = [];

  for (let f = 0; f < spec.stories; f += 1) {
    const topY = Math.round(f * storyHeightM * 1000) / 1000;
    const bottomY = f === 0 ? groundBottomY : Math.round((topY - 0.22) * 1000) / 1000;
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

function buildHomelandPortalsAndRooms(spec, layout) {
  const { halfW, halfD, doorClearWidthM, doorClearHeightM, storyVox, partitionIz } = layout;
  const storyHeightM = storyVox * VOXEL_SIZE_METERS;
  const partZ = Math.round(partitionIz * VOXEL_SIZE_METERS * 1000) / 1000;
  const mainPortalId = `${spec.id}_portal_main_entrance`;
  const innerPortalId = `${spec.id}_portal_partition`;

  const portals = [
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 0.5 * 1000) / 1000, z: halfD }),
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
      center: Object.freeze({ x: 0, y: 1.05, z: Math.round((partZ + VOXEL_SIZE_METERS) * 1000) / 1000 }),
      normal: Object.freeze({ x: 0, y: 0, z: -1 }),
      width: 1.54,
      height: 2.09,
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
          y: Math.round(storyHeightM * 0.5 * 1000) / 1000,
          z: Math.round(((halfD + partZ) * 0.5) * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.5) * 1000) / 1000,
          y: Math.round((storyHeightM * 0.5) * 1000) / 1000,
          z: Math.max(0.75, Math.round(((halfD - partZ) * 0.5 - 0.25) * 1000) / 1000),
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
          y: Math.round(storyHeightM * 0.5 * 1000) / 1000,
          z: Math.round(((-halfD + partZ) * 0.5) * 1000) / 1000,
        }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.5) * 1000) / 1000,
          y: Math.round((storyHeightM * 0.5) * 1000) / 1000,
          z: Math.max(0.75, Math.round(((partZ + halfD) * 0.5 - 0.25) * 1000) / 1000),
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

function buildHomelandSockets(spec, layout) {
  const sb = layout.signboardLocalOffset;
  const { halfD } = layout;

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_homeland_doorway`,
      socketRole: 'homeland_doorway',
      entityId: spec.id,
      floorId: 0,
      actionId: 'cross_homeland_doorway',
      approachLocal: makeSocketTransform('door_approach', { x: 0, y: 0, z: halfD + 1.1 }, Math.PI),
      contactLocal: makeSocketTransform('door_contact', { x: 0, y: 0, z: halfD }, Math.PI),
      exitLocal: makeSocketTransform('door_exit', { x: 0, y: 0, z: halfD - 0.9 }, Math.PI),
      actorAnchor: 'root',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_homeland_hearth_bench`,
      socketRole: 'homeland_hearth_bench',
      entityId: spec.id,
      floorId: 0,
      actionId: 'use_homeland_craft_station',
      approachLocal: makeSocketTransform('bench_approach', { x: -1.25, y: 0, z: 0.75 }, Math.PI),
      contactLocal: makeSocketTransform('bench_contact', { x: -1.25, y: 0.25, z: 0 }, 0),
      exitLocal: makeSocketTransform('bench_exit', { x: -0.5, y: 0, z: 0.75 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_homeland_plaque_post`,
      socketRole: 'homeland_plaque_post',
      entityId: spec.id,
      floorId: 0,
      actionId: 'read_homeland_house_plaque',
      approachLocal: makeSocketTransform('plaque_approach', { x: sb.x, y: 0, z: sb.z + 0.8 }, Math.PI),
      contactLocal: makeSocketTransform('plaque_contact', { x: sb.x, y: sb.y, z: sb.z }, 0),
      exitLocal: makeSocketTransform('plaque_exit', { x: sb.x, y: 0, z: sb.z + 1.0 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.1,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function createPolymorphicHomelandInstance(spec, layout) {
  const storyHeightM = Math.round(layout.storyVox * VOXEL_SIZE_METERS * 1000) / 1000;

  if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
    const isCommercial = spec.premisesCategory !== 'courtyard_cottage';
    const gridW = Math.max(8, Math.round(layout.widthM / 0.75));
    const gridD = Math.max(8, Math.round(layout.depthM / 0.75));
    return new LeasablePremisesArchetypeBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      premisesCategory: spec.premisesCategory,
      isCommercialAllowed: isCommercial,
      isResidentialAllowed: true,
      weeklyRentGp: spec.weeklyRentGp,
      securityDepositGp: spec.weeklyRentGp * 2,
      minLeaseWeeks: 1,
      weeklyUpkeepGp: Math.max(3, Math.round(spec.weeklyRentGp * 0.12)),
      landlordNpcId: spec.landlordNpcId,
      strictRentBounds: true,
      interiorGridSpec: {
        gridW,
        gridD,
        ceilingH: storyHeightM,
        cellSizeM: 0.75,
        entranceCell: { x: Math.floor(gridW * 0.5), z: gridD - 1 },
      },
      signboardAnchorSpec: {
        localOffset: layout.signboardLocalOffset,
        yawRad: 0,
        vacantPlaqueTextZh: `${spec.name}招租—周租${spec.weeklyRentGp}金`,
        defaultShopPlaqueZh: `${spec.name}门牌`,
      },
      workstationAndTrafficSpec: {
        maxWorkstationSlots: isCommercial ? 5 : 1,
        maxStaffHeadcount: isCommercial ? 4 : 1,
        baseDailyCustomerFootfall: isCommercial ? 16 : 0,
        maxConcurrentPatrons: isCommercial ? 10 : 4,
        avgSpendPerCustomerGp: isCommercial ? 2.4 : 0.4,
      },
    });
  }

  return new ArchitecturalBuildingBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: `icon_${spec.id}`,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole || 'homeland_dwelling',
    voxelSize: layout.visualVoxelSizeMeters,
    stories: spec.stories,
    hasDormers: true,
    hasChimney: true,
    windowStyle: spec.windowStyle || 'mullioned',
  });
}

function createHomelandEntryDescriptor(spec, indexSeed) {
  const layout = computeHomelandBuildingLayout(spec);
  const colliders = buildHomelandColliders(spec, layout);
  const floors = buildHomelandFloors(spec, layout, indexSeed);
  const { portals, rooms } = buildHomelandPortalsAndRooms(spec, layout);
  const interactionSockets = buildHomelandSockets(spec, layout);
  const cap = ASSET_BUDGETS.building;
  const isCompactDiorama = isCompactFishBucketHomeland(spec);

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
    primaryMaterialIds: Object.freeze([SHARED_HOMELAND_B_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_HOMELAND_B_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([
      SHARED_HOMELAND_B_MATERIAL_KEYS[2],
      SHARED_HOMELAND_B_MATERIAL_KEYS[3],
      SHARED_HOMELAND_B_MATERIAL_KEYS[4],
    ]),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: isCompactDiorama ? 4500 : spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_HOMELAND_B_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: layout.visualVoxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole || spec.premisesCategory || 'homeland_dwelling',
    homelandGroup: spec.homelandGroup,
    polityId: spec.polityId,
    stories: spec.stories,
    roofStyle: spec.roofStyle,
    signatureMotif: spec.signatureMotif,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: layout.doorClearWidthM,
    doorClearHeightM: layout.doorClearHeightM,
    foundationSkirtMinY: layout.gameplayMinY,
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
    i18nKey: `pack.c7.buildings_rural.${spec.id}.name`,
    i18nLoreKey: `pack.c7.buildings_rural.${spec.id}.lore`,
    category: 'building',
    domain: 'buildings_rural',
    baseClass: spec.baseClass,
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
      return createPolymorphicHomelandInstance(spec, layout);
    },

    buildVisual(ctx = {}) {
      return buildHomelandBuildingVisual(spec, ctx);
    },
  });
}

export const HOMELAND_VILLAGES_B_ENTRIES = Object.freeze(
  HOMELAND_VILLAGES_B_SPECS.map((spec, idx) =>
    upgradeHomelandBEntry(createHomelandEntryDescriptor(spec, idx + 1))
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_homeland_micro_villages_b',
  packVersion: '1.0.0',
  domain: 'buildings_rural',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'ArchitecturalBuildingBase',
    'LeasablePremisesArchetypeBase',
  ]),
  lazyLoadable: true,
  entries: HOMELAND_VILLAGES_B_ENTRIES,

  async load(scope) {
    const instances = HOMELAND_VILLAGES_B_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c7_homeland_micro_villages_b',
      entries: HOMELAND_VILLAGES_B_ENTRIES,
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
        '[pack_c7_homeland_micro_villages_b] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of HOMELAND_VILLAGES_B_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
        registry.registerLeasablePremisesArchetype(inst);
      } else {
        registry.registerBuildingArchetype(inst);
      }
      count += 1;
    }
    return count;
  },
});

export {
  HOMELAND_VILLAGES_B_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_HOMELAND_B_MATERIAL_KEYS,
  inspectHomelandMeshReliefMetrics,
  isCompactFishBucketHomeland,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c7_homeb_lizardfolk_smokefish_bamboo_hut: Object.freeze({ mod: _p2Mod0, vs: 0.08, span: Object.freeze([148, 104, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.2, y: 0.0, z: -4.48 }), max: Object.freeze({ x: 5.2, y: 8.08, z: 4.48 }) }), kineticParts: [{"node": "bamboo_hut_smoke_vent", "mode": "rotate", "axis": [1, 0, 0]}, {"node": "bamboo_hut_drying_arm", "mode": "rotate", "axis": [0, 1, 0]}] }),
  c7_homeb_ridgeborn_boulder_windbreak_hall: Object.freeze({ mod: _p2Mod1, vs: 0.0625, span: Object.freeze([188, 128, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0938, y: 0.0, z: -3.5625 }), max: Object.freeze({ x: 5.0938, y: 7.625, z: 3.5625 }) }), kineticParts: [{"node": "windbreak_hall_smoke_damper", "mode": "hinge", "axis": [1, 0, 0]}, {"node": "windbreak_hall_wind_vane", "mode": "hinge", "axis": [0, 1, 0]}], furnishingMeta: {"id": "c7_homeb_ridgeborn_boulder_windbreak_hall", "name": "岭裔巨石挡风长厅", "nameEn": "Ridgeborn Boulder Windbreak Hall", "category": "building", "groundOffsetY": 0, "interactionSockets": [{"id": "socket_windbreak_main_portal", "actionId": "enter_ridgeborn_windbreak_hall", "role": "door", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}, {"id": "socket_smoke_damper_chain", "actionId": "adjust_hearth_smoke_damper", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 0, "y": 0.125, "z": 0.75}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 0, "y": 0.125, "z": 1.375}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 0, "y": 0.125, "z": 1.375}, "yawRad": 3.141592653589793}}, {"id": "socket_wind_vane_inspect", "actionId": "check_alpine_wind_vane", "role": "control", "actorAnchor": "feet", "contactLocal": {"position": {"x": 1.25, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": 1.25, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.25, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}, {"id": "socket_ridgeborn_clan_plaque", "actionId": "read_ridgeborn_clan_plaque", "role": "text", "actorAnchor": "feet", "contactLocal": {"position": {"x": -1.375, "y": 0, "z": 3.625}, "yawRad": 3.141592653589793}, "approachLocal": {"position": {"x": -1.375, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}, "exitLocal": {"position": {"x": -1.375, "y": 0, "z": 4.125}, "yawRad": 3.141592653589793}}]} }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
