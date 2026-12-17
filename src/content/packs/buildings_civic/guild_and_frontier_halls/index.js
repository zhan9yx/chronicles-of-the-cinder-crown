/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/index.js
 * Track C Round C6 Agent 2 Asset Pack (Wave R4 V2 Sculpted): `pack_c6_guild_and_frontier_halls`
 * 24 modular adventurer guild, frontier domain governance/construction, and
 * secondary-profession workshop micro-voxel facilities under domain `buildings_civic`.
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  LeasablePremisesArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  GUILD_FRONTIER_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_GUILD_FRONTIER_MATERIAL_KEYS,
} from './guildFrontierSpecs.js';
import {
  VOXEL_SIZE_METERS,
  buildGuildFacilityVisual,
  computeGuildFacilityLayout,
  inspectFacilityMeshReliefMetrics,
} from './guildFrontierVoxelBuilder.js';
import { upgradeGuildFrontierEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './r18_c6_guild_carpenter_sawmill_yard.js';
import * as _p2Mod1 from './r18_c6_guild_lord_council_chamber.js';
import * as _p2Mod2 from './r18_c6_guild_river_wharf_depot.js';
import * as _p2Mod3 from './r18_c6_guild_stone_windmill_gristmill.js';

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

function buildFacilityColliders(spec, layout) {
  const { halfW, halfD, doorHalfVox, storyVox, partitionIz } = layout;
  const wallT = VOXEL_SIZE_METERS * 3;
  const wallTopY = Math.round(spec.stories * storyVox * VOXEL_SIZE_METERS * 1000) / 1000;
  const doorHalfM = doorHalfVox * VOXEL_SIZE_METERS;
  const partZ = partitionIz * VOXEL_SIZE_METERS;
  const storyHeightM = storyVox * VOXEL_SIZE_METERS;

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

function buildFacilityFloors(spec, layout, indexSeed) {
  const ownerNum = 9600 + indexSeed;
  const storyHeightM = layout.storyVox * VOXEL_SIZE_METERS;
  const spans = [];

  for (let f = 0; f < spec.stories; f += 1) {
    const topY = Math.round(f * storyHeightM * 1000) / 1000;
    const bottomY = f === 0 ? layout.bounds.min.y : Math.round((topY - 0.22) * 1000) / 1000;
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

function buildFacilityPortalsAndRooms(spec, layout) {
  const { halfW, halfD, doorClearWidthM, doorClearHeightM, storyVox, partitionIz } = layout;
  const storyHeightM = storyVox * VOXEL_SIZE_METERS;
  const partZ = partitionIz * VOXEL_SIZE_METERS;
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
      center: Object.freeze({ x: 0, y: 1.15, z: Math.round((partZ + 0.11) * 1000) / 1000 }),
      normal: Object.freeze({ x: 0, y: 0, z: -1 }),
      width: 1.5,
      height: 2.3,
      thresholdY: 0,
      doorState: 'open',
    }),
  ];

  const rooms = [
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: Math.round(storyHeightM * 0.5 * 1000) / 1000, z: Math.round(((halfD + partZ) * 0.5) * 1000) / 1000 }),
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
        center: Object.freeze({ x: 0, y: Math.round(storyHeightM * 0.5 * 1000) / 1000, z: Math.round(((-halfD + partZ) * 0.5) * 1000) / 1000 }),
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

function buildFacilitySockets(spec, layout) {
  const sb = layout.signboardLocalOffset;
  const { halfD } = layout;

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_guild_main_entrance`,
      socketRole: 'guild_main_entrance',
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_or_exit_guild_facility',
      approachLocal: makeSocketTransform('entrance_approach', { x: 0, y: 0, z: halfD + 1.1 }, Math.PI),
      contactLocal: makeSocketTransform('entrance_contact', { x: 0, y: 0, z: halfD }, Math.PI),
      exitLocal: makeSocketTransform('entrance_exit', { x: 0, y: 0, z: halfD - 0.9 }, Math.PI),
      actorAnchor: 'root',
      approachRadius: 1.25,
      facingTolerance: 0.75,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_guild_service_station`,
      socketRole: 'guild_service_station',
      entityId: spec.id,
      floorId: 0,
      actionId: 'interact_guild_or_craft_counter',
      approachLocal: makeSocketTransform('service_approach', { x: -1.25, y: 0, z: 0.75 }, Math.PI),
      contactLocal: makeSocketTransform('service_contact', { x: -1.25, y: 0.25, z: 0 }, 0),
      exitLocal: makeSocketTransform('service_exit', { x: -0.5, y: 0, z: 0.75 }, 0),
      actorAnchor: 'root',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_guild_sign_plaque`,
      socketRole: 'guild_sign_plaque',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_facility_signboard',
      approachLocal: makeSocketTransform('sign_approach', { x: sb.x, y: 0, z: sb.z + 0.8 }, Math.PI),
      contactLocal: makeSocketTransform('sign_contact', { x: sb.x, y: sb.y, z: sb.z }, 0),
      exitLocal: makeSocketTransform('sign_exit', { x: sb.x, y: 0, z: sb.z + 1.0 }, 0),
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

function createPolymorphicFacilityInstance(spec, layout) {
  const storyHeightM = Math.round(layout.storyVox * VOXEL_SIZE_METERS * 1000) / 1000;

  if (spec.baseClass === 'ArchitecturalComplexBase') {
    const walkableFloors = [];
    for (let s = 0; s <= spec.stories; s += 1) {
      walkableFloors.push({
        minX: -layout.halfW,
        maxX: layout.halfW,
        minZ: -layout.halfD,
        maxZ: layout.halfD,
        y: Math.round(s * storyHeightM * 1000) / 1000,
        label: `floor_${s}`,
      });
    }
    return new ArchitecturalComplexBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      category: spec.complexCategory || 'town',
      factionId: 'wayfarer_guild',
      biomeKey: 'river_gorge',
      worldPos: { x: 0, y: 0, z: 0 },
      footprintRadius: Math.ceil(Math.max(layout.halfW, layout.halfD) + 3),
      discoveredOnStart: true,
      floors: walkableFloors,
      stairsAndLadders: [
        {
          id: `${spec.id}_main_stair`,
          kind: 'stair',
          fromFloor: 0,
          toFloor: 1,
          bottomY: 0,
          topY: storyHeightM,
        },
      ],
    });
  }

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
        defaultShopPlaqueZh: `${spec.name}执业铁牌`,
      },
      workstationAndTrafficSpec: {
        maxWorkstationSlots: isCommercial ? 5 : 1,
        maxStaffHeadcount: isCommercial ? 4 : 1,
        baseDailyCustomerFootfall: isCommercial ? 18 : 0,
        maxConcurrentPatrons: isCommercial ? 10 : 4,
        avgSpendPerCustomerGp: isCommercial ? 2.5 : 0.4,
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
    buildingRole: spec.buildingRole || 'guild_facility',
    voxelSize: VOXEL_SIZE_METERS,
    stories: spec.stories,
    hasDormers: true,
    hasChimney: true,
    windowStyle: spec.windowStyle || 'mullioned',
  });
}

function createGuildFacilityEntryDescriptor(spec, indexSeed) {
  const layout = computeGuildFacilityLayout(spec);
  const colliders = buildFacilityColliders(spec, layout);
  const floors = buildFacilityFloors(spec, layout, indexSeed);
  const { portals, rooms } = buildFacilityPortalsAndRooms(spec, layout);
  const interactionSockets = buildFacilitySockets(spec, layout);
  const cap = ASSET_BUDGETS[spec.category];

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
    primaryMaterialIds: Object.freeze([SHARED_GUILD_FRONTIER_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_GUILD_FRONTIER_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([
      SHARED_GUILD_FRONTIER_MATERIAL_KEYS[2],
      SHARED_GUILD_FRONTIER_MATERIAL_KEYS[3],
      SHARED_GUILD_FRONTIER_MATERIAL_KEYS[4],
    ]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(cap.maxPrimitives, layout.declaredPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(cap.maxVertices, layout.declaredVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: layout.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...SHARED_GUILD_FRONTIER_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: layout.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole || spec.premisesCategory || spec.complexCategory || 'guild_hall',
    polityId: spec.polityId,
    stories: spec.stories,
    massingTopology: spec.massingTopology,
    signatureFeature: spec.signatureFeature,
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
    category: spec.category,
    domain: 'buildings_civic',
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
      return createPolymorphicFacilityInstance(spec, layout);
    },

    buildVisual(ctx = {}) {
      return buildGuildFacilityVisual(spec, ctx);
    },
  });
}

export const GUILD_AND_FRONTIER_HALL_ENTRIES = Object.freeze(
  GUILD_FRONTIER_SPECS.map((spec, idx) => upgradeGuildFrontierEntry(createGuildFacilityEntryDescriptor(spec, idx + 1)))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_guild_and_frontier_halls',
  packVersion: '1.0.0',
  domain: 'buildings_civic',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'ArchitecturalBuildingBase',
    'ArchitecturalComplexBase',
    'LeasablePremisesArchetypeBase',
  ]),
  lazyLoadable: true,
  entries: GUILD_AND_FRONTIER_HALL_ENTRIES,

  async load(scope) {
    const instances = GUILD_AND_FRONTIER_HALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c6_guild_and_frontier_halls',
      entries: GUILD_AND_FRONTIER_HALL_ENTRIES,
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
      throw new TypeError('[pack_c6_guild_and_frontier_halls] registerInto requires a WorldContentRegistry');
    }
    let count = 0;
    for (const entry of GUILD_AND_FRONTIER_HALL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalComplexBase') {
        registry.registerArchitecturalComplex(inst);
      } else if (entry.baseClass === 'LeasablePremisesArchetypeBase') {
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
  GUILD_FRONTIER_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_GUILD_FRONTIER_MATERIAL_KEYS,
  inspectFacilityMeshReliefMetrics,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c6_guild_carpenter_sawmill_yard: Object.freeze({ mod: _p2Mod0, vs: 0.0625, span: Object.freeze([192, 160, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5938, y: 0.0, z: -4.4063 }), max: Object.freeze({ x: 5.5938, y: 10.0, z: 4.4063 }) }), kineticParts: [{"node": "sawmill_drive_waterwheel", "mode": "spin", "axis": [1, 0, 0]}, {"node": "sawmill_carriage_hoist", "mode": "actuator", "axis": [0, 1, 0]}, {"node": "sawmill_yard_gate_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c6_guild_lord_council_chamber: Object.freeze({ mod: _p2Mod1, vs: 0.08, span: Object.freeze([176, 178, 180]), bounds: Object.freeze({ min: Object.freeze({ x: -6.24, y: 0.0, z: -6.64 }), max: Object.freeze({ x: 6.24, y: 14.24, z: 6.64 }) }), kineticParts: [{"node": "council_chamber_summon_bell", "mode": "pendulum", "axis": [1, 0, 0]}, {"node": "council_chamber_crest_vane", "mode": "spin", "axis": [0, 1, 0]}, {"node": "council_chamber_front_door", "mode": "hinge", "axis": [0, 1, 0]}] }),
  c6_guild_river_wharf_depot: Object.freeze({ mod: _p2Mod2, vs: 0.125, span: Object.freeze([112, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -5.5625, y: 0.0, z: -5.75 }), max: Object.freeze({ x: 5.5625, y: 11.125, z: 5.75 }) }), kineticParts: [{"node": "wharf_depot_cargo_crane", "mode": "oscillate", "axis": [0, 1, 0]}, {"node": "wharf_depot_hoist_drum", "mode": "spin", "axis": [1, 0, 0]}] }),
  c6_guild_stone_windmill_gristmill: Object.freeze({ mod: _p2Mod3, vs: 0.125, span: Object.freeze([148, 144, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -7.5, y: 0.0, z: -4.8125 }), max: Object.freeze({ x: 7.5, y: 15.75, z: 4.8125 }) }), kineticParts: [{"node": "gristmill_windmill_rotor", "mode": "rotate", "axis": [0, 0, 1]}, {"node": "gristmill_cap_fantail", "mode": "rotate", "axis": [1, 0, 0]}] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
